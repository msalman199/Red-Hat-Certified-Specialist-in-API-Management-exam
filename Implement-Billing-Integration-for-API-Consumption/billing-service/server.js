const express = require('express');
const { Pool } = require('pg');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const cron = require('node-cron');

const app = express();

// Stripe webhooks require the raw body for signature verification,
// so we register that route before the JSON body parser.
app.post('/api/stripe/webhook', express.raw({ type: 'application/json' }), handleStripeWebhook);
app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

async function initializeTables() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS api_usage (
      id SERIAL PRIMARY KEY,
      consumer_id VARCHAR(255) NOT NULL,
      service_name VARCHAR(255) NOT NULL,
      endpoint VARCHAR(255) NOT NULL,
      request_count INTEGER DEFAULT 0,
      timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS billing_plans (
      id SERIAL PRIMARY KEY,
      plan_name VARCHAR(255) UNIQUE NOT NULL,
      requests_per_month INTEGER NOT NULL,
      overage_rate DECIMAL(10,4) DEFAULT 0.002,
      monthly_fee DECIMAL(10,2) DEFAULT 0.00
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS customer_subscriptions (
      id SERIAL PRIMARY KEY,
      consumer_id VARCHAR(255) UNIQUE NOT NULL,
      plan_id INTEGER REFERENCES billing_plans(id),
      stripe_customer_id VARCHAR(255),
      current_usage INTEGER DEFAULT 0,
      billing_cycle VARCHAR(50) DEFAULT 'monthly',
      next_billing_date TIMESTAMP,
      status VARCHAR(50) DEFAULT 'active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS billing_invoices (
      id SERIAL PRIMARY KEY,
      consumer_id VARCHAR(255) NOT NULL,
      invoice_period_start TIMESTAMP NOT NULL,
      invoice_period_end TIMESTAMP NOT NULL,
      total_requests INTEGER DEFAULT 0,
      base_amount DECIMAL(10,2) DEFAULT 0.00,
      overage_amount DECIMAL(10,2) DEFAULT 0.00,
      total_amount DECIMAL(10,2) DEFAULT 0.00,
      status VARCHAR(50) DEFAULT 'pending',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  console.log('Billing tables initialized successfully');
}

async function seedBillingPlans() {
  const plans = [
    { plan_name: 'Basic', requests_per_month: 1000, overage_rate: 0.0020, monthly_fee: 9.99 },
    { plan_name: 'Professional', requests_per_month: 10000, overage_rate: 0.0015, monthly_fee: 49.99 },
    { plan_name: 'Enterprise', requests_per_month: 100000, overage_rate: 0.0010, monthly_fee: 199.99 }
  ];

  for (const plan of plans) {
    await pool.query(`
      INSERT INTO billing_plans (plan_name, requests_per_month, overage_rate, monthly_fee)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (plan_name) DO NOTHING
    `, [plan.plan_name, plan.requests_per_month, plan.overage_rate, plan.monthly_fee]);
  }

  console.log('Billing plans seeded successfully');
}

// Record one API usage event for a consumer
app.post('/api/usage/track', async (req, res) => {
  try {
    const { consumer_id, service_name, endpoint } = req.body;

    await pool.query(`
      INSERT INTO api_usage (consumer_id, service_name, endpoint, request_count)
      VALUES ($1, $2, $3, 1)
    `, [consumer_id, service_name, endpoint]);

    await pool.query(`
      UPDATE customer_subscriptions
      SET current_usage = current_usage + 1
      WHERE consumer_id = $1
    `, [consumer_id]);

    res.json({ success: true, message: 'Usage tracked successfully' });
  } catch (error) {
    console.error('Error tracking usage:', error);
    res.status(500).json({ error: 'Failed to track usage' });
  }
});

// Create a local subscription record plus a real Stripe customer and subscription
app.post('/api/subscriptions', async (req, res) => {
  try {
    const { consumer_id, email, plan_name, billing_cycle = 'monthly' } = req.body;

    const planResult = await pool.query('SELECT * FROM billing_plans WHERE plan_name = $1', [plan_name]);
    if (planResult.rows.length === 0) {
      return res.status(404).json({ error: 'Billing plan not found' });
    }
    const plan = planResult.rows[0];

    // Create the Stripe customer
    const customer = await stripe.customers.create({
      email,
      metadata: { consumer_id, plan_name }
    });

    // Create a Stripe product and recurring price for this plan
    const product = await stripe.products.create({
      name: `API Access - ${plan.plan_name}`,
      metadata: { plan_name: plan.plan_name }
    });

    const intervalCount = billing_cycle === 'quarterly' ? 3 : 1;
    const unitAmount = billing_cycle === 'quarterly'
      ? Math.round(plan.monthly_fee * 3 * 100)
      : Math.round(plan.monthly_fee * 100);

    const price = await stripe.prices.create({
      product: product.id,
      unit_amount: unitAmount,
      currency: 'usd',
      recurring: {
        interval: 'month',
        interval_count: intervalCount
      }
    });

    // Create the Stripe subscription (test mode, requires a payment method in a real
    // flow; here we set payment_behavior to 'default_incomplete' so it can be created
    // without a card attached, which is suitable for this training lab)
    const subscription = await stripe.subscriptions.create({
      customer: customer.id,
      items: [{ price: price.id }],
      payment_behavior: 'default_incomplete',
      metadata: { consumer_id, plan_name }
    });

    const nextBillingDate = new Date();
    if (billing_cycle === 'monthly') {
      nextBillingDate.setMonth(nextBillingDate.getMonth() + 1);
    } else {
      nextBillingDate.setMonth(nextBillingDate.getMonth() + 3);
    }

    await pool.query(`
      INSERT INTO customer_subscriptions
        (consumer_id, plan_id, stripe_customer_id, billing_cycle, next_billing_date)
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (consumer_id) DO UPDATE SET
        plan_id = $2,
        stripe_customer_id = $3,
        billing_cycle = $4,
        next_billing_date = $5
    `, [consumer_id, plan.id, customer.id, billing_cycle, nextBillingDate]);

    res.json({
      success: true,
      subscription: {
        consumer_id,
        plan_name,
        billing_cycle,
        stripe_customer_id: customer.id,
        stripe_subscription_id: subscription.id,
        next_billing_date: nextBillingDate
      }
    });
  } catch (error) {
    console.error('Error creating subscription:', error.message);
    res.status(500).json({ error: 'Failed to create subscription', details: error.message });
  }
});

// Fetch usage stats for a consumer for the current calendar month
app.get('/api/usage/:consumer_id', async (req, res) => {
  try {
    const { consumer_id } = req.params;

    const usageResult = await pool.query(`
      SELECT service_name, endpoint, SUM(request_count) AS total_requests
      FROM api_usage
      WHERE consumer_id = $1
        AND DATE_TRUNC('month', timestamp) = DATE_TRUNC('month', CURRENT_DATE)
      GROUP BY service_name, endpoint
      ORDER BY total_requests DESC
    `, [consumer_id]);

    const subscriptionResult = await pool.query(`
      SELECT cs.*, bp.plan_name, bp.requests_per_month, bp.overage_rate, bp.monthly_fee
      FROM customer_subscriptions cs
      JOIN billing_plans bp ON cs.plan_id = bp.id
      WHERE cs.consumer_id = $1
    `, [consumer_id]);

    res.json({
      consumer_id,
      usage: usageResult.rows,
      subscription: subscriptionResult.rows[0] || null
    });
  } catch (error) {
    console.error('Error fetching usage:', error);
    res.status(500).json({ error: 'Failed to fetch usage data' });
  }
});

// Compute and store an invoice for one consumer's current billing period
async function generateInvoice(subscription) {
  const { consumer_id, requests_per_month, overage_rate, monthly_fee, billing_cycle } = subscription;

  const periodEnd = new Date();
  const periodStart = new Date();
  if (billing_cycle === 'monthly') {
    periodStart.setMonth(periodStart.getMonth() - 1);
  } else {
    periodStart.setMonth(periodStart.getMonth() - 3);
  }

  const usageResult = await pool.query(`
    SELECT COALESCE(SUM(request_count), 0) AS total_requests
    FROM api_usage
    WHERE consumer_id = $1 AND timestamp >= $2 AND timestamp <= $3
  `, [consumer_id, periodStart, periodEnd]);

  const totalRequests = parseInt(usageResult.rows[0].total_requests, 10);
  const allowedRequests = billing_cycle === 'quarterly' ? requests_per_month * 3 : requests_per_month;
  const baseAmount = billing_cycle === 'quarterly' ? monthly_fee * 3 : monthly_fee;

  let overageAmount = 0;
  if (totalRequests > allowedRequests) {
    overageAmount = (totalRequests - allowedRequests) * overage_rate;
  }
  const totalAmount = parseFloat((baseAmount + overageAmount).toFixed(2));

  const invoiceResult = await pool.query(`
    INSERT INTO billing_invoices
      (consumer_id, invoice_period_start, invoice_period_end, total_requests, base_amount, overage_amount, total_amount, status)
    VALUES ($1, $2, $3, $4, $5, $6, $7, 'paid')
    RETURNING id
  `, [consumer_id, periodStart, periodEnd, totalRequests, baseAmount, overageAmount, totalAmount]);

  const nextBillingDate = new Date();
  if (billing_cycle === 'monthly') {
    nextBillingDate.setMonth(nextBillingDate.getMonth() + 1);
  } else {
    nextBillingDate.setMonth(nextBillingDate.getMonth() + 3);
  }

  await pool.query(`
    UPDATE customer_subscriptions
    SET next_billing_date = $1, current_usage = 0
    WHERE consumer_id = $2
  `, [nextBillingDate, consumer_id]);

  console.log(`Invoice ${invoiceResult.rows[0].id} generated for ${consumer_id}: $${totalAmount}`);
  return invoiceResult.rows[0].id;
}

// Process all due subscriptions for a given billing cycle
async function processBillingCycle(cycle) {
  console.log(`Processing ${cycle} billing cycle...`);

  const subscriptions = await pool.query(`
    SELECT cs.*, bp.requests_per_month, bp.overage_rate, bp.monthly_fee
    FROM customer_subscriptions cs
    JOIN billing_plans bp ON cs.plan_id = bp.id
    WHERE cs.billing_cycle = $1 AND cs.status = 'active'
  `, [cycle]);

  const results = [];
  for (const subscription of subscriptions.rows) {
    const invoiceId = await generateInvoice(subscription);
    results.push({ consumer_id: subscription.consumer_id, invoice_id: invoiceId });
  }

  console.log(`${cycle} billing cycle processing completed: ${results.length} invoice(s)`);
  return results;
}

// Scheduled monthly billing run: 1st of each month at 02:00
cron.schedule('0 2 1 * *', () => {
  processBillingCycle('monthly');
});

// Scheduled quarterly billing run: 1st of Jan/Apr/Jul/Oct at 03:00
cron.schedule('0 3 1 1,4,7,10 *', () => {
  processBillingCycle('quarterly');
});

// Manual trigger, used for testing in this lab instead of waiting for the cron schedule
app.post('/api/billing/process', async (req, res) => {
  try {
    const { cycle = 'monthly' } = req.body;
    const results = await processBillingCycle(cycle);
    res.json({ success: true, cycle, invoices_created: results.length, results });
  } catch (error) {
    console.error('Error processing billing cycle:', error);
    res.status(500).json({ error: 'Failed to process billing cycle' });
  }
});

// Retrieve invoices for a consumer
app.get('/api/invoices/:consumer_id', async (req, res) => {
  try {
    const { consumer_id } = req.params;

    const invoicesResult = await pool.query(`
      SELECT * FROM billing_invoices
      WHERE consumer_id = $1
      ORDER BY created_at DESC
    `, [consumer_id]);

    res.json({ consumer_id, invoices: invoicesResult.rows });
  } catch (error) {
    console.error('Error fetching invoices:', error);
    res.status(500).json({ error: 'Failed to fetch invoices' });
  }
});

// Stripe webhook handler: verifies signature and reacts to key billing events.
// STRIPE_WEBHOOK_SECRET is provided by `stripe listen` during local testing.
async function handleStripeWebhook(req, res) {
  const signature = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (error) {
    console.error('Webhook signature verification failed:', error.message);
    return res.status(400).send(`Webhook Error: ${error.message}`);
  }

  switch (event.type) {
    case 'invoice.payment_succeeded':
      console.log(`Stripe reports payment succeeded for invoice ${event.data.object.id}`);
      break;
    case 'invoice.payment_failed':
      console.log(`Stripe reports payment failed for invoice ${event.data.object.id}`);
      break;
    case 'customer.subscription.updated':
      console.log(`Stripe subscription updated: ${event.data.object.id}`);
      break;
    case 'customer.subscription.deleted':
      console.log(`Stripe subscription cancelled: ${event.data.object.id}`);
      break;
    default:
      console.log(`Unhandled Stripe event type: ${event.type}`);
  }

  res.json({ received: true });
}

initializeTables()
  .then(() => seedBillingPlans())
  .catch((error) => console.error('Startup initialization failed:', error));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Billing service running on port ${PORT}`);
});

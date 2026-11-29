<div align="center">

# 💳 API Billing Integration with Kong, PostgreSQL & Stripe

### Gateway-Level Plan Enforcement, Usage Tracking, and Invoice Generation with Stripe Test Mode

![Kong](https://img.shields.io/badge/Kong-API%20Gateway-003459?style=for-the-badge&logo=kong&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Billing%20DB-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Billing%20Service-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-Test%20Mode-635BFF?style=for-the-badge&logo=stripe&logoColor=white)
![API Management](https://img.shields.io/badge/API-Management-blue?style=for-the-badge)
![Al Nafi](https://img.shields.io/badge/Al%20Nafi-Cloud%20Labs-0A66C2?style=for-the-badge)

</div>

---

## 📑 Table of Contents

- [🎯 Overview](#-overview)
- [✅ Key Accomplishments](#-key-accomplishments)
- [🧩 Integration Components](#-integration-components)
- [🌍 Why This Matters](#-why-this-matters)
- [📚 Key Concepts](#-key-concepts)
- [🚀 Next Steps](#-next-steps)
- [🏁 Conclusion](#-conclusion)

---

## 🎯 Overview

> 🧪 **Lab Environment:** Kong API Gateway, a PostgreSQL-backed Node.js billing service, and Stripe's test-mode API.

In this lab, you built a working API billing integration. Kong enforces plan boundaries at the gateway through consumers and per-tier rate limiting, the billing service tracks usage and generates invoices, and the complete pipeline was verified from tracked API calls through to a calculated invoice with correct base fees and overage charges.

---

## ✅ Key Accomplishments

1. 🔗 **Built a working API billing integration** combining Kong API Gateway, a PostgreSQL-backed Node.js billing service, and Stripe's test-mode API
2. 👥 **Configured Kong consumers and per-tier rate limiting** to enforce plan boundaries at the gateway level
3. 📊 **Implemented usage tracking and invoice generation logic** in the billing service
4. 🧾 **Verified the complete pipeline** from tracked API calls through to a calculated invoice with correct base fees and overage charges

---

## 🧩 Integration Components

| 🧱 Component | 🎯 Role in the Pipeline |
|--------------|------------------------|
| **Kong API Gateway** | Consumers and per-tier rate limiting enforce plan boundaries at the gateway level |
| **Node.js Billing Service** | Implements usage tracking and invoice generation logic |
| **PostgreSQL** | Backs the billing service (`api_usage` and `billing_invoices` tables) |
| **Stripe (test mode)** | Handles billing without building a payment processor from scratch |

---

## 🌍 Why This Matters

This mirrors how real SaaS and API-platform businesses meter consumption, enforce fair-use limits, and automate recurring billing without building a payment processor from scratch.

---

## 📚 Key Concepts

| 🔑 Term | 📖 Description |
|---------|----------------|
| **Kong Consumer** | An API consumer configured in Kong and tied to a plan tier |
| **Per-Tier Rate Limiting** | Enforces plan boundaries at the gateway level |
| **Usage Tracking** | Recording API calls per consumer in the billing service |
| **Invoice Generation** | Calculating an invoice from tracked usage |
| **Base Fee** | The fixed charge included in a calculated invoice |
| **Overage Charges** | Additional charges applied beyond a plan's included usage |
| **Stripe Test Mode** | Stripe's test-mode API used for the billing integration |
| **`api_usage` / `billing_invoices`** | PostgreSQL tables used by the billing service |

---

## 🚀 Next Steps

- 🪝 **Add Stripe webhook signature verification testing** with the Stripe CLI (`stripe listen --forward-to`)
- 📈 **Build a Grafana dashboard** on top of the `api_usage` and `billing_invoices` tables for usage analytics
- 🔔 **Implement alerting** (for example, via email or Slack webhook) when a consumer approaches their plan's request limit

---

## 🏁 Conclusion

In this lab, you built a working API billing integration by combining Kong API Gateway, a PostgreSQL-backed Node.js billing service, and Stripe's test-mode API. You configured Kong consumers and per-tier rate limiting to enforce plan boundaries at the gateway level, implemented usage tracking and invoice generation logic in the billing service, and verified the complete pipeline from tracked API calls through to a calculated invoice with correct base fees and overage charges. This mirrors how real SaaS and API-platform businesses meter consumption, enforce fair-use limits, and automate recurring billing without building a payment processor from scratch.

---

<div align="center">

![Al Nafi](https://img.shields.io/badge/Powered%20by-Al%20Nafi-0A66C2?style=for-the-badge)

**🎓 Al Nafi – Cybersecurity & Cloud Education Platform**

</div>

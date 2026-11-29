<div align="center">

# 💳 Kong API Gateway: Usage-Based Billing with Prometheus & Grafana

### Tiered Rate Limiting, Metrics Collection, and Billing Pipeline on Kong + PostgreSQL

![Kong](https://img.shields.io/badge/Kong-API%20Gateway-003459?style=for-the-badge&logo=kong&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Billing%20DB-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Prometheus](https://img.shields.io/badge/Prometheus-Metrics-E6522C?style=for-the-badge&logo=prometheus&logoColor=white)
![Grafana](https://img.shields.io/badge/Grafana-Dashboards-F46800?style=for-the-badge&logo=grafana&logoColor=white)
![Rate Limiting](https://img.shields.io/badge/Rate%20Limiting-HTTP%20429-red?style=for-the-badge)
![Al Nafi](https://img.shields.io/badge/Al%20Nafi-Cloud%20Labs-0A66C2?style=for-the-badge)

</div>

---

## 📑 Table of Contents

- [🎯 Overview](#-overview)
- [✅ Key Accomplishments](#-key-accomplishments)
- [🔍 End-to-End Verification Results](#-end-to-end-verification-results)
- [📚 Key Concepts](#-key-concepts)
- [🚀 Next Steps](#-next-steps)
- [🏁 Conclusion](#-conclusion)

---

## 🎯 Overview

> 🧪 **Lab Environment:** A complete Kong API Gateway stack backed by PostgreSQL, with Prometheus collecting gateway metrics, Grafana visualizing request volume, and a usage-based billing script persisting per-tier costs in a relational database.

This lab brings together API gateway configuration, observability, and monetization into a single working pipeline. You deploy Kong, define three consumer tiers with distinct rate limits and API keys, observe live traffic through Prometheus and Grafana, calculate per-tier charges from request counts, and prove that rate limiting actively blocks traffic once a tier's threshold is exceeded.

---

## ✅ Key Accomplishments

1. 🦍 **Deployed a complete Kong API Gateway stack** backed by PostgreSQL
2. 👥 **Configured three consumer tiers** with distinct rate limits and API keys
3. 📈 **Enabled Prometheus-based metrics collection** to observe live traffic
4. 💰 **Built a usage-based billing pipeline** that calculates per-tier costs from request counts and persists them in a relational database
5. 📊 **Connected Grafana to Prometheus** to visualize request volume over time
6. 🔬 **Verified the entire pipeline end to end** across metrics, dashboards, billing records, and rate-limit enforcement

---

## 🔍 End-to-End Verification Results

| ✔️ Check | 🎯 Confirmed Outcome |
|----------|---------------------|
| Prometheus scraping | Prometheus scraped Kong successfully |
| Grafana dashboards | Grafana rendered live data |
| Billing persistence | Billing records validated in PostgreSQL |
| Rate-limit enforcement | HTTP `429` returned once a tier's threshold is exceeded |

---

## 📚 Key Concepts

| 🔑 Term | 📖 Description |
|---------|----------------|
| **Kong API Gateway** | The gateway layer that fronts the API, enforces per-consumer policies, and exposes metrics |
| **PostgreSQL** | Relational database backing the Kong stack and storing the calculated billing records |
| **Consumer Tier** | A class of API consumer with its own API key and rate limit |
| **Rate Limiting** | Per-tier request thresholds enforced by the gateway |
| **HTTP 429** | The response returned when a consumer exceeds its tier's threshold, proving rate limiting is active |
| **Prometheus Plugin** | Kong plugin that exposes gateway metrics for Prometheus to scrape |
| **Usage-Based Billing** | Cost calculation derived from per-tier request counts |
| **Grafana** | Visualization layer connected to Prometheus to chart request volume over time |
| **usage_alerts** | Alerting logic in the lab that can be wired into a notification channel |
| **Consumer Labels** | Prometheus plugin configuration option that would enable live per-consumer metrics |

---

## 🚀 Next Steps

- 🔁 **Redis-backed rate limiting** for multi-node deployments
- 🔔 **Wire the `usage_alerts` logic into a real notification channel**, such as email or Slack
- 🏷️ **Replace the fixed per-tier usage counts** in the billing script with live per-consumer metrics once you add consumer labels to the Prometheus plugin configuration

---

## 🏁 Conclusion

In this lab, you deployed a complete Kong API Gateway stack backed by PostgreSQL, configured three consumer tiers with distinct rate limits and API keys, and enabled Prometheus-based metrics collection to observe live traffic. You built a usage-based billing pipeline that calculates per-tier costs from request counts and persists them in a relational database, and you connected Grafana to Prometheus to visualize request volume over time. Finally, you verified the entire pipeline end to end: confirming Prometheus scraped Kong successfully, checking that Grafana rendered live data, validating billing records in PostgreSQL, and proving that rate limiting actively blocks traffic with HTTP 429 once a tier's threshold is exceeded.

---

<div align="center">

![Al Nafi](https://img.shields.io/badge/Powered%20by-Al%20Nafi-0A66C2?style=for-the-badge)

**🎓 Al Nafi – Cybersecurity & Cloud Education Platform**

</div>

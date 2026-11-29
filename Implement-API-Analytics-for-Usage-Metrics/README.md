<div align="center">

# 📊 API Analytics Pipeline with NGINX, Prometheus & Grafana

### Rate Limiting, Status Monitoring, Alerting Rules, and Dashboards in an Isolated Docker Compose Environment

![NGINX](https://img.shields.io/badge/NGINX-API%20Gateway-009639?style=for-the-badge&logo=nginx&logoColor=white)
![Prometheus](https://img.shields.io/badge/Prometheus-Metrics-E6522C?style=for-the-badge&logo=prometheus&logoColor=white)
![Grafana](https://img.shields.io/badge/Grafana-Dashboards-F46800?style=for-the-badge&logo=grafana&logoColor=white)
![Docker Compose](https://img.shields.io/badge/Docker%20Compose-Isolated%20Stack-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![API Management](https://img.shields.io/badge/API-Management-blue?style=for-the-badge)
![Al Nafi](https://img.shields.io/badge/Al%20Nafi-Cloud%20Labs-0A66C2?style=for-the-badge)

</div>

---

## 📑 Table of Contents

- [🎯 Overview](#-overview)
- [✅ Key Accomplishments](#-key-accomplishments)
- [🧩 Stack Components](#-stack-components)
- [💡 Key Takeaway](#-key-takeaway)
- [📚 Key Concepts](#-key-concepts)
- [🚀 Production Next Steps](#-production-next-steps)
- [🏁 Conclusion](#-conclusion)

---

## 🎯 Overview

> 🧪 **Lab Environment:** An isolated Docker Compose environment running NGINX, the nginx-prometheus-exporter, Prometheus, and Grafana.

In this lab, students built a complete API analytics pipeline. NGINX acts as the API gateway with rate limiting and status monitoring, the nginx-prometheus-exporter exposes its metrics, Prometheus scrapes them and evaluates alerting rules, and Grafana presents the results through two provisioned dashboards. Live traffic was generated to validate that data flowed correctly through the entire stack.

---

## ✅ Key Accomplishments

1. 🐳 **Built a complete API analytics pipeline** using NGINX, the nginx-prometheus-exporter, Prometheus, and Grafana, entirely within an isolated Docker Compose environment
2. 🚦 **Configured rate limiting and status monitoring** on an API gateway
3. 🎯 **Defined Prometheus scrape targets** for the pipeline
4. 🚨 **Defined alerting rules** based on real exporter metric names
5. 🔁 **Generated live traffic** to validate that data flowed correctly through the entire stack
6. 📈 **Provisioned two Grafana dashboards** that transform raw request and connection counters into operational and business-facing views

---

## 🧩 Stack Components

| 🧱 Component | 🎯 Role in the Pipeline |
|--------------|------------------------|
| **NGINX** | API gateway with rate limiting and status monitoring |
| **nginx-prometheus-exporter** | Exposes NGINX metrics for Prometheus |
| **Prometheus** | Scrapes targets and evaluates alerting rules |
| **Grafana** | Visualizes metrics through two provisioned dashboards |
| **Docker Compose** | Runs the entire stack in an isolated environment |

---

## 💡 Key Takeaway

The two provisioned Grafana dashboards demonstrated how raw request and connection counters can be transformed into operational and business-facing views, reinforcing the difference between **infrastructure-level monitoring** and **higher-level usage reporting**.

---

## 📚 Key Concepts

| 🔑 Term | 📖 Description |
|---------|----------------|
| **API Analytics Pipeline** | End-to-end flow from gateway metrics to exporter, Prometheus, and Grafana |
| **NGINX API Gateway** | Gateway configured with rate limiting and status monitoring |
| **nginx-prometheus-exporter** | Component that exposes NGINX metrics in Prometheus format |
| **Scrape Target** | An endpoint Prometheus is configured to collect metrics from |
| **Alerting Rules** | Prometheus rules written against real exporter metric names |
| **Provisioned Dashboards** | Grafana dashboards defined up front rather than built manually |
| **Operational vs. Business Views** | Infrastructure-level monitoring compared with higher-level usage reporting |
| **Docker Compose Isolation** | The full stack runs in a self-contained environment |

---

## 🚀 Production Next Steps

- 🔐 **Secure Grafana and Prometheus** behind authentication and TLS
- 🔔 **Persist Alertmanager notifications** to a real incident management system
- 🔬 **Extend metric collection** to capture per-endpoint latency and error breakdowns rather than aggregate NGINX statistics alone

---

## 🏁 Conclusion

In this lab, students built a complete API analytics pipeline using NGINX, the nginx-prometheus-exporter, Prometheus, and Grafana, entirely within an isolated Docker Compose environment. Students configured rate limiting and status monitoring on an API gateway, defined Prometheus scrape targets and alerting rules based on real exporter metric names, and generated live traffic to validate that data flowed correctly through the entire stack. The two provisioned Grafana dashboards demonstrated how raw request and connection counters can be transformed into operational and business-facing views, reinforcing the difference between infrastructure-level monitoring and higher-level usage reporting.

---

<div align="center">

![Al Nafi](https://img.shields.io/badge/Powered%20by-Al%20Nafi-0A66C2?style=for-the-badge)

**🎓 Al Nafi – Cybersecurity & Cloud Education Platform**

</div>

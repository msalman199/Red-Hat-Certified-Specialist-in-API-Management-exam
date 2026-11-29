<div align="center">

# 📘 OpenAPI Specification Versioning with Swagger UI & ReDoc

### Versioned OpenAPI 3.0 Specs, Interactive Documentation via Docker Compose, and Automated Validation & Version Switching

![OpenAPI](https://img.shields.io/badge/OpenAPI-3.0-6BA539?style=for-the-badge&logo=openapiinitiative&logoColor=white)
![Swagger UI](https://img.shields.io/badge/Swagger%20UI-Interactive%20Docs-85EA2D?style=for-the-badge&logo=swagger&logoColor=black)
![ReDoc](https://img.shields.io/badge/ReDoc-API%20Docs-D32F2F?style=for-the-badge&logo=redoc&logoColor=white)
![Docker Compose](https://img.shields.io/badge/Docker%20Compose-Deployment-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Shell Script](https://img.shields.io/badge/Shell%20Script-Automation-4EAA25?style=for-the-badge&logo=gnubash&logoColor=white)
![Al Nafi](https://img.shields.io/badge/Al%20Nafi-Cloud%20Labs-0A66C2?style=for-the-badge)

</div>

---

## 📑 Table of Contents

- [🎯 Overview](#-overview)
- [✅ Key Accomplishments](#-key-accomplishments)
- [🔄 Specification Version Upgrade](#-specification-version-upgrade)
- [📚 Key Concepts](#-key-concepts)
- [💡 Key Takeaway](#-key-takeaway)
- [🚀 Next Steps](#-next-steps)
- [🏁 Conclusion](#-conclusion)

---

## 🎯 Overview

> 🧪 **Lab Environment:** Two OpenAPI 3.0 specifications for an e-commerce API, served as interactive documentation through Swagger UI and ReDoc using Docker Compose, with a shell script automating validation and active-version switching.

In this lab, students wrote two complete, valid OpenAPI 3.0 specifications that track a realistic version upgrade, deployed them as interactive documentation, and built a script that makes validation and version switching a repeatable workflow rather than a manual task.

---

## ✅ Key Accomplishments

1. 📝 **Wrote two complete, valid OpenAPI 3.0 specifications** for an e-commerce API
2. 🔄 **Tracked a realistic version upgrade** from v1.0.0 to v2.0.0
3. 🔍 **Added a new search endpoint and a new schema field** in v2.0.0 while retaining full backward-compatible coverage of the original paths
4. 🐳 **Deployed the specifications as interactive documentation** using Swagger UI and ReDoc through Docker Compose
5. 🌐 **Verified each service independently** over HTTP
6. ⚙️ **Built and exercised a shell script** that automates specification validation and active-version switching

---

## 🔄 Specification Version Upgrade

| 🏷️ Version | 📝 Description |
|-----------|----------------|
| **v1.0.0** | Original e-commerce API specification |
| **v2.0.0** | Adds a new search endpoint and a new schema field, while retaining full backward-compatible coverage of the original paths |

---

## 📚 Key Concepts

| 🔑 Term | 📖 Description |
|---------|----------------|
| **OpenAPI 3.0** | Specification format used to describe the e-commerce API |
| **Specification Versioning** | Tracking an API's evolution from v1.0.0 to v2.0.0 |
| **Backward Compatibility** | v2.0.0 retains full coverage of the original paths |
| **Swagger UI** | Interactive documentation tool deployed for the specifications |
| **ReDoc** | Documentation tool deployed alongside Swagger UI |
| **Docker Compose** | Used to deploy both documentation services |
| **Specification Validation** | Automated checking that a spec is valid, handled by the shell script |
| **Active-Version Switching** | Automated selection of which spec version is currently served |

---

## 💡 Key Takeaway

The shell script reinforces how documentation tooling can be integrated into a repeatable workflow rather than handled manually.

---

## 🚀 Next Steps

- 📋 **Extend the script to auto-generate a changelog** between spec versions
- 🔁 **Wire the validation step into a CI pipeline** that blocks merges on invalid specifications
- 🔐 **Add authentication in front of the documentation portal** before using this pattern in a production environment

---

## 🏁 Conclusion

In this lab, students wrote two complete, valid OpenAPI 3.0 specifications for an e-commerce API, tracking a realistic version upgrade from v1.0.0 to v2.0.0 that added a new search endpoint and a new schema field while retaining full backward-compatible coverage of the original paths. Students then deployed those specifications as interactive documentation using Swagger UI and ReDoc through Docker Compose, and verified each service independently over HTTP. Finally, students built and exercised a shell script that automates specification validation and active-version switching, reinforcing how documentation tooling can be integrated into a repeatable workflow rather than handled manually.

---

<div align="center">

![Al Nafi](https://img.shields.io/badge/Powered%20by-Al%20Nafi-0A66C2?style=for-the-badge)

**🎓 Al Nafi – Cybersecurity & Cloud Education Platform**

</div>

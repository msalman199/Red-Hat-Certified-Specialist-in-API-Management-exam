<div align="center">

# 📨 API Management: Secure User Invitation Workflow

### Single-Use Tokens, JWT + Database Validation & Revocation

![Red Hat](https://img.shields.io/badge/Red_Hat-EE0000?style=for-the-badge&logo=redhat&logoColor=white)
![API Management](https://img.shields.io/badge/API_Management-0A66C2?style=for-the-badge&logo=openapiinitiative&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)
![REST API](https://img.shields.io/badge/REST_API-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![Security](https://img.shields.io/badge/Secure_Registration-D32F2F?style=for-the-badge&logo=letsencrypt&logoColor=white)

</div>

---

## 📑 Table of Contents

- [🎯 Overview](#-overview)
- [🏆 Key Accomplishments](#-key-accomplishments)
- [🔐 Security Properties Verified](#-security-properties-verified)
- [🧠 Key Concepts](#-key-concepts)
- [💡 Why This Matters](#-why-this-matters)
- [✅ Conclusion](#-conclusion)

---

## 🎯 Overview

In this lab, students implemented a **complete secure user invitation workflow**. It combines single-use, time-limited tokens with endpoints to manage invitations and a registration form aligned with the API's JSON schema.

---

## 🏆 Key Accomplishments

| # | 🏅 Skill | 📝 What You Achieved |
|---|----------|---------------------|
| 1 | 🎟️ **Secure Token Generation** | Generated single-use, time-limited tokens backed by both a signed JWT and a database-stored random token |
| 2 | 🔌 **Invitation Endpoints** | Exposed endpoints to create, list, and revoke invitations |
| 3 | 📝 **Registration Form** | Built a registration form whose field names were explicitly aligned with the API's expected JSON schema |
| 4 | 🧪 **Security Testing** | Tested the two core security properties of the system (see below) |

---

## 🔐 Security Properties Verified

| ✅ Property | 📝 Test Result |
|------------|----------------|
| **No replay of accepted invitations** | An accepted invitation cannot be replayed to create a second account |
| **Revoked invitations are unusable** | A revoked invitation cannot be used at all, even if the link was never consumed |

---

## 🧠 Key Concepts

| 🔑 Concept | 📖 Description |
|-----------|----------------|
| **Invitation Token** | A single-use, time-limited token backed by both a signed JWT and a database-stored random token |
| **Token Expiration** | A time limit after which an invitation can no longer be used |
| **Single-Use Enforcement** | Ensuring an accepted invitation cannot create a second account |
| **Status Tracking** | Recording the state of each invitation, including revocation |
| **Invitation Revocation** | Invalidating an invitation, even one that was never consumed |
| **Schema-Aligned Form Fields** | Frontend field names matching the API's expected JSON schema |

---

## 💡 Why This Matters

Token expiration, single-use enforcement, and status tracking work together to prevent invitation links from being **reused, guessed, or exploited**. Keeping frontend form fields consistent with backend schema names is essential for a functional and secure registration flow.

---

## ✅ Conclusion

In this lab, students built a secure invitation workflow with single-use, time-limited tokens backed by a signed JWT and a database-stored random token, endpoints to create, list, and revoke invitations, and a schema-aligned registration form. Testing confirmed that accepted invitations cannot be replayed and revoked invitations cannot be used at all.

---

<div align="center">

![Al Nafi](https://img.shields.io/badge/Al_Nafi-Cybersecurity_Education-0A66C2?style=for-the-badge)

**Happy Learning! 🚀**

</div>

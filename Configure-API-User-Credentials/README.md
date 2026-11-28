<div align="center">

# 🔑 API Management: Credential Management System

### Node.js & Express: Registration, JWT Login & API Key Lifecycle

![Red Hat](https://img.shields.io/badge/Red_Hat-EE0000?style=for-the-badge&logo=redhat&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)
![REST API](https://img.shields.io/badge/REST_API-009688?style=for-the-badge&logo=fastapi&logoColor=white)

</div>

---

## 📑 Table of Contents

- [🎯 Overview](#-overview)
- [🏆 Key Accomplishments](#-key-accomplishments)
- [🔐 Key Security Takeaways](#-key-security-takeaways)
- [🏭 Production Considerations](#-production-considerations)
- [🧠 Key Concepts](#-key-concepts)
- [🚀 Next Steps](#-next-steps)
- [✅ Conclusion](#-conclusion)

---

## 🎯 Overview

In this lab, students built a **complete API credential management system using Node.js and Express**. The system covers user registration, JWT-based login, API key generation, and a full key lifecycle. Students also built a browser-based dashboard that consumes the same REST endpoints.

---

## 🏆 Key Accomplishments

| # | 🏅 Skill | 📝 What You Achieved |
|---|----------|---------------------|
| 1 | 📝 **User Registration** | Implemented user registration with hashed passwords |
| 2 | 🎟️ **JWT-Based Login** | Implemented login using JSON Web Tokens |
| 3 | 🔑 **API Key Generation** | Implemented API key generation |
| 4 | 🔄 **Key Lifecycle** | Implemented a full key lifecycle of renewal, rotation, and revocation |
| 5 | 🖥️ **Browser Dashboard** | Built and tested a browser-based dashboard that consumes the same REST endpoints, showing how backend authentication logic and frontend clients interact over HTTP |

---

## 🔐 Key Security Takeaways

- 🚫 Never hardcode secrets in shared code
- ⏳ Prefer short-lived keys with regular rotation over long-lived static credentials
- ✅ Always validate expiration server-side rather than trusting client input

---

## 🏭 Production Considerations

The in-memory design used in this lab should be changed for production use:

| ⚠️ Lab Design | ✅ Production Replacement |
|--------------|---------------------------|
| In-memory storage of users and keys | A persistent database for users and keys |
| Secrets in the application | Secrets loaded from environment variables or a secrets manager |
| Plain traffic | All traffic served over HTTPS |
| No record of administrative actions | An audit log of administrative actions such as key issuance and revocation |

---

## 🧠 Key Concepts

| 🔑 Concept | 📖 Description |
|-----------|----------------|
| **Password Hashing** | Storing hashed passwords rather than plain text at registration |
| **JWT (JSON Web Token)** | The token format used for login |
| **API Key** | A credential generated for a user to access the API |
| **Key Renewal** | Extending the validity of an existing key |
| **Key Rotation** | Replacing a key with a new one on a regular basis |
| **Key Revocation** | Invalidating a key so it can no longer be used |
| **Server-Side Expiration Validation** | Checking key expiration on the server rather than trusting client input |
| **REST Endpoints** | The HTTP interface shared by the backend and the browser dashboard |
| **Audit Log** | A record of administrative actions such as key issuance and revocation |

---

## 🚀 Next Steps

Students are encouraged to extend this lab by adding:

- 🔁 Refresh-token support
- 🎯 Per-key scopes and permissions
- 🚦 Rate limiting on authentication endpoints

---

## ✅ Conclusion

In this lab, students built a Node.js and Express credential management system with hashed-password registration, JWT login, API key generation, and a full renewal, rotation, and revocation lifecycle, plus a browser dashboard that uses the same REST endpoints. The key security takeaways are to avoid hardcoded secrets, prefer short-lived rotated keys, and validate expiration server-side. Before production use, the in-memory design should be replaced as described above.

---

<div align="center">

![Al Nafi](https://img.shields.io/badge/Al_Nafi-Cybersecurity_Education-0A66C2?style=for-the-badge)

**Happy Learning! 🚀**

</div>

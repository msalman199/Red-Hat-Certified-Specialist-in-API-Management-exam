<div align="center">

# 🔄 Application Lifecycle Management API with Node.js, Express & SQLite

### State Machine Enforcement, Audit History, Scheduled Reactivation, and Bulk Operations

![Node.js](https://img.shields.io/badge/Node.js-Runtime-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-REST%20API-000000?style=for-the-badge&logo=express&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-Database-003B57?style=for-the-badge&logo=sqlite&logoColor=white)
![curl](https://img.shields.io/badge/curl-Verification-073551?style=for-the-badge&logo=curl&logoColor=white)
![API Management](https://img.shields.io/badge/API-Management-blue?style=for-the-badge)
![Al Nafi](https://img.shields.io/badge/Al%20Nafi-Cloud%20Labs-0A66C2?style=for-the-badge)

</div>

---

## 📑 Table of Contents

- [🎯 Overview](#-overview)
- [✅ Key Accomplishments](#-key-accomplishments)
- [🔁 Application States](#-application-states)
- [🔍 Verification Outcomes](#-verification-outcomes)
- [📚 Key Concepts](#-key-concepts)
- [🌍 Why This Matters](#-why-this-matters)
- [🏁 Conclusion](#-conclusion)

---

## 🎯 Overview

> 🧪 **Lab Environment:** A Node.js and Express REST API backed by a SQLite database, exercised with curl-based verification steps in each task.

In this lab, students built a working application lifecycle management API that enforces a strict state machine across four application states. Beyond basic transitions, the API records an auditable history of every state change and supports advanced operations: scheduled reactivation, bulk state updates, and a cancellation cleanup routine that revokes API keys.

---

## ✅ Key Accomplishments

1. 🏗️ **Built a working lifecycle management API** in Node.js and Express, backed by a SQLite database
2. 🚦 **Enforced a strict state machine** for Registered, Active, Suspended, and Canceled applications
3. ✔️ **Implemented state transition validation** so only permitted transitions succeed
4. 📜 **Maintained an auditable history** of every state change
5. ⏰ **Added scheduled reactivation** for suspended applications
6. 📦 **Implemented bulk state updates** that behave correctly even when some items fail
7. 🔑 **Built a cancellation cleanup routine** that revokes API keys

---

## 🔁 Application States

| 🏷️ State | 📝 Description |
|----------|----------------|
| **Registered** | Application has been created within the lifecycle API |
| **Active** | Application is in active use |
| **Suspended** | Application is suspended and eligible for scheduled reactivation |
| **Canceled** | Application has been canceled and its API keys revoked by the cleanup routine |

---

## 🔍 Verification Outcomes

Through the curl-based verification steps in each task, students confirmed that:

| ✔️ Check | 🎯 Confirmed Outcome |
|----------|---------------------|
| Valid transitions | Succeed |
| Invalid transitions | Rejected with clear error messages |
| Cleanup operations | Behave correctly |
| Bulk operations | Behave correctly even when some items fail |

---

## 📚 Key Concepts

| 🔑 Term | 📖 Description |
|---------|----------------|
| **Application Lifecycle** | The progression of an application through Registered, Active, Suspended, and Canceled states |
| **State Machine** | A model that permits only defined transitions between states |
| **State Transition Validation** | Rejecting invalid transitions with clear error messages |
| **Audit History** | A record of every state change |
| **Scheduled Reactivation** | Automatically returning a suspended application to service at a later time |
| **Bulk State Update** | Changing the state of multiple applications in one operation, with partial failures handled correctly |
| **Cancellation Cleanup** | A routine that revokes API keys when an application is canceled |
| **Node.js / Express** | Runtime and web framework used to build the REST API |
| **SQLite** | Embedded relational database backing the API |

---

## 🌍 Why This Matters

This exercise reinforces core patterns for managing entity lifecycles safely in production-style REST APIs.

---

## 🏁 Conclusion

In this lab, students built a working application lifecycle management API in Node.js and Express, backed by a SQLite database, that enforces a strict state machine for Registered, Active, Suspended, and Canceled applications. Students implemented state transition validation, an auditable history of every state change, and advanced operations including scheduled reactivation, bulk state updates, and a cancellation cleanup routine that revokes API keys. By completing the curl-based verification steps in each task, students confirmed that valid transitions succeed, invalid transitions are rejected with clear error messages, and cleanup and bulk operations behave correctly even when some items fail. This exercise reinforces core patterns for managing entity lifecycles safely in production-style REST APIs.

---

<div align="center">

![Al Nafi](https://img.shields.io/badge/Powered%20by-Al%20Nafi-0A66C2?style=for-the-badge)

**🎓 Al Nafi – Cybersecurity & Cloud Education Platform**

</div>

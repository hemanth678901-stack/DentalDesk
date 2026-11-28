# DentalDesk Security Specification & Threat Model

## 1. System Invariants & Access Control Policy

1. **Public Read-Only Data Isolation**:
   - `/clinicPublic/*`, `/doctors/*`, `/services/*`, `/faqs/*` documents are readable by any client (including unauthenticated public visitors).
   - Only authorized staff with `admin` role can write, modify, or delete public clinic content.

2. **Zero Public Access to Patient Records (Strict PII Isolation)**:
   - `/appointmentRequests/*` documents contain patient PII (name, phone number, health treatment preference, and visit notes).
   - Public visitors (unauthenticated or non-staff) CANNOT read, query, list, or enumerate any `/appointmentRequests/*` document.
   - Public visitors can ONLY create (`create`) a request with strict constraints:
     - Initial `status` MUST be `'pending'`
     - `consentAgreed` MUST be `true`
     - Timestamp `createdAt` MUST equal `request.time`
     - Length and regex guards on `patientName`, `contactNumber`, `preferredDate`, and `preferredSlot`
     - No injecting privileged staff fields (like `assignedDoctorName`, `confirmedTimeSlot`, `statusReason`, `updatedByStaffUid`) on creation.

3. **Restricted Status Lifecycle & Action-Based Updates**:
   - Only authenticated staff members present in `/staff/{uid}` with `isActive == true` can read or update `/appointmentRequests/*`.
   - Permitted status transitions:
     - `pending` -> `confirmed` | `rejected` | `cancelled`
     - `confirmed` -> `completed` | `cancelled`
     - Terminal states: `completed`, `cancelled`, and `rejected` cannot be transitioned back except by an `admin`.
   - Update operations must record `updatedAt == request.time` and `updatedByStaffUid == request.auth.uid`.

4. **Staff Privilege Escalation Guard**:
   - `/staff/{uid}` documents can only be created or modified by users who already have `role == 'admin'` in `/staff/$(request.auth.uid)`.
   - Non-admin staff cannot modify their own `role` field or elevate other accounts.
   - Bootstrapped admin is verified against pre-seeded or environmental trusted administrator credentials (`hemanth678901@gmail.com`).

---

## 2. The "Dirty Dozen" Adversarial Payloads

| Payload ID | Target Collection / Operation | Attack Vector | Expected Result |
|---|---|---|---|
| **DD-01** | `GET /appointmentRequests` | Public visitor attempts to list/query all patient appointment requests | **PERMISSION_DENIED** |
| **DD-02** | `GET /appointmentRequests/req_123` | Public visitor attempts direct document read of a patient's request | **PERMISSION_DENIED** |
| **DD-03** | `CREATE /appointmentRequests/req_hack` | Attacker attempts to pre-approve appointment (`status: "confirmed"`) | **PERMISSION_DENIED** |
| **DD-04** | `CREATE /appointmentRequests/req_hack` | Attacker omits required consent (`consentAgreed: false`) | **PERMISSION_DENIED** |
| **DD-05** | `CREATE /appointmentRequests/req_hack` | Attacker supplies fabricated past client timestamp instead of `request.time` | **PERMISSION_DENIED** |
| **DD-06** | `CREATE /appointmentRequests/req_hack` | Attacker injects shadow field (`isAdmin: true`, `discountCode: "FREE"`) | **PERMISSION_DENIED** |
| **DD-07** | `CREATE /appointmentRequests/req_hack` | Contact number format poisoning (injecting 10KB string) | **PERMISSION_DENIED** |
| **DD-08** | `UPDATE /appointmentRequests/req_123` | Unauthenticated public visitor attempts to change status or notes | **PERMISSION_DENIED** |
| **DD-09** | `UPDATE /appointmentRequests/req_123` | Receptionist attempts to alter immutable creation time `createdAt` | **PERMISSION_DENIED** |
| **DD-10** | `UPDATE /staff/receptionist_uid` | Receptionist attempts self-privilege escalation to `role: "admin"` | **PERMISSION_DENIED** |
| **DD-11** | `UPDATE /clinicPublic/main` | Unauthenticated attacker attempts defacement of clinic fee note or address | **PERMISSION_DENIED** |
| **DD-12** | `DELETE /appointmentRequests/req_123` | Non-admin staff attempts permanent deletion of patient request record | **PERMISSION_DENIED** |

---

## 3. Test Runner Design

The accompanying `firestore.rules.test.ts` executes these test cases against the Firebase Rules testing framework (@firebase/rules-unit-testing) to assert that every single payload of the Dirty Dozen is rejected, while verifying that authorized public creations and staff actions succeed.

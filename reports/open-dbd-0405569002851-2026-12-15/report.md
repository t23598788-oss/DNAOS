# Open-DBD Read-Only Verification — บริษัท 0405569002851

- วันที่ทดสอบ (UTC): 2026-12-15
- ขอบเขต: Read-Only, บริษัทเดียว (`0405569002851`) เท่านั้น
- ไม่ใช้ Mock กับ Open-DBD, ไม่ดึงข้อมูลทั้งประเทศ, ไม่แตะ Production, ไม่แก้ OTP/Gateway/สิทธิ์/ฐานข้อมูล

## คำตอบชัดเจน

**ดึงบริษัท 0405569002851 จาก Open-DBD จริงสำเร็จหรือไม่? → สำเร็จ (PASS)**

ได้ HTTP `200` จาก Open-DBD API จริง และได้ข้อมูลตรงกับเลขทะเบียนที่ค้นหา:
- ชื่อไทย: บริษัท ดีเอ็นเอ โอเอส จำกัด
- ชื่ออังกฤษ: DNA OS CO., LTD.
- สถานะ: ยังดำเนินกิจการอยู่
- ที่อยู่: 435 หมู่ที่ 8 โนนท่อน เมืองขอนแก่น ขอนแก่น

แต่ **ยังไม่ผ่านการยืนยันเป็น One-Click Verified Identity** เพราะ Open-DBD API สาธารณะไม่มีหลักฐานยืนยันตัวตนบุคคลและอำนาจเชื่อมโยงนิติบุคคล (กรรมการ/ผู้มีอำนาจลงนาม)

## 1. ข้อมูลชุดข้อมูลและ Resource จริง

- Dataset: `ข้อมูลทะเบียนนิติบุคคล` (`dataset_11_03`)
- CKAN package id: `3960314e-eef5-4be6-b63e-8f3e982460e4`
- Resource id: `bc6ed576-dee1-4b72-b144-e11c8d122e26`
- Resource format: `JSON`
- Resource URL: `https://openapi.dbd.go.th/api/v1/juristic_person/{OrganizationJuristicID}`
- `datastore_active`: `false`
- เงื่อนไขการเข้าถึง: ไม่มี (`resource_accessible_condition: ไม่มี`)
- License: Open Data Common
- Last updated: 2026-11-30
- Source: https://opendata.dbd.go.th/dataset/dataset_11_03
- หลักฐาน: `dataset-package-show.json`, `resource-show.json`

## 2. การรองรับ CKAN datastore_search

ทดสอบ:
`GET https://opendata.dbd.go.th/api/3/action/datastore_search?resource_id=bc6ed576-dee1-4b72-b144-e11c8d122e26&limit=1&filters={"OrganizationJuristicID":"0405569002851"}`

ผลลัพธ์:
- HTTP `404`
- Body: `success: false`, `"Resource \"bc6ed576-dee1-4b72-b144-e11c8d122e26\" was not found."`
- สาเหตุ: resource นี้ `datastore_active: false` จึงไม่รองรับ CKAN datastore_search
- หลักฐาน: `datastore-search-check.json`

ทางเลือกที่ Open-DBD อนุญาตจริง: เรียก resource URL แบบระบุเลขทะเบียนรายบริษัทผ่าน path parameter `{OrganizationJuristicID}` (ไม่ใช่การดาวน์โหลดทั้งประเทศ)

## 3. การเรียก API จริงรายบริษัท

- Method: `GET`
- URL: `https://openapi.dbd.go.th/api/v1/juristic_person/0405569002851`
- HTTP Status: `200`
- Content-Type ที่ได้รับ: `text/html; charset=utf-8` (แต่ body เป็น JSON)
- เวลาที่เรียก: `2026-12-15T07:58:44Z` (มีการเรียกครั้งแรกเวลา `2026-12-15T07:56:09Z` ได้ผลเดียวกัน)
- `time_total`: `1.289506s`
- Source: Open-DBD resource `bc6ed576-dee1-4b72-b144-e11c8d122e26`
- หลักฐาน raw: `juristic_person-response.json`, `juristic_person-response.headers.txt`

## 4. Response Schema ที่ได้รับจริง

```json
{
  "status": { "code": "1000", "description": "Success" },
  "data": [
    {
      "cd:OrganizationJuristicPerson": {
        "cd:OrganizationJuristicID": "string",
        "cd:OrganizationJuristicNameTH": "string",
        "cd:OrganizationJuristicNameEN": "string",
        "cd:OrganizationJuristicType": "string",
        "cd:OrganizationJuristicRegisterDate": "YYYYMMDD",
        "cd:OrganizationJuristicStatus": "string",
        "cd:OrganizationJuristicObjective": {
          "td:JuristicObjective": {
            "td:JuristicObjectiveCode": "string",
            "td:JuristicObjectiveTextTH": "string",
            "td:JuristicObjectiveTextEN": "string"
          }
        },
        "cd:OrganizationJuristicRegisterCapital": "string|null",
        "cd:OrganizationJuristicPaidUpCapital": "string|null",
        "cd:OrganizationJuristicBranchName": "string",
        "cd:OrganizationJuristicAddress": {
          "cr:AddressType": {
            "cd:Address": "string",
            "cd:AddressNo": "string|null",
            "cd:Moo": "string|null",
            "cd:CitySubDivision": {
              "cr:CitySubDivisionCode": "string",
              "cr:CitySubDivisionTextTH": "string"
            },
            "cd:City": {
              "cr:CityCode": "string",
              "cr:CityTextTH": "string"
            },
            "cd:CountrySubDivision": {
              "cr:CountrySubDivisionCode": "string",
              "cr:CountrySubDivisionTextTH": "string"
            }
          }
        }
      }
    }
  ]
}
```

## 5. ข้อมูลบริษัทที่ได้รับจริง

- เลขทะเบียนนิติบุคคล: `0405569002851`
- ชื่อไทย: `บริษัท ดีเอ็นเอ โอเอส จำกัด`
- ชื่ออังกฤษ: `DNA OS CO., LTD.`
- ประเภทนิติบุคคล: `บริษัทจำกัด`
- วันที่จดทะเบียน: `20260322`
- สถานะ: `ยังดำเนินกิจการอยู่`
- สาขา: `สำนักงานใหญ่`
- ทุนจดทะเบียน: `1000000.0`
- ทุนชำระแล้ว: `null`
- วัตถุประสงค์: `58202` — การจัดทำซอฟต์แวร์สำเร็จรูป (ยกเว้นซอฟต์แวร์เกมสำเร็จรูป) / Software publishing (except software games)
- ที่อยู่:
  - `cd:Address`: `435  หมู่ที่ 8`
  - `cd:AddressNo`: `435`, `cd:Moo`: `8`
  - ตำบล: `โนนท่อน` (`40011800`)
  - อำเภอ: `เมืองขอนแก่น` (`4001`)
  - จังหวัด: `ขอนแก่น` (`TH-40`)

## 6. เปรียบเทียบกับข้อมูลต้นทาง/คำขอ

| รายการ | ค่าที่ค้นหา/ต้นทาง | ค่าที่ Open-DBD ตอบกลับ | ผล |
|---|---|---|---|
| เลขทะเบียนนิติบุคคล | `0405569002851` | `0405569002851` | PASS — ตรงกัน |
| ชื่อนิติบุคคล (ไทย) | ต้องมีชื่อไทยตาม metadata | `บริษัท ดีเอ็นเอ โอเอส จำกัด` | PASS |
| ชื่อนิติบุคคล (อังกฤษ) | ต้องมีชื่ออังกฤษตาม metadata | `DNA OS CO., LTD.` | PASS |
| สถานะนิติบุคคล | ต้องมีสถานะ | `ยังดำเนินกิจการอยู่` | PASS |
| ที่อยู่สำนักงานใหญ่ | ต้องมีที่อยู่ | `435 หมู่ที่ 8 โนนท่อน เมืองขอนแก่น ขอนแก่น` | PASS (ไม่มีรหัสไปรษณีย์ใน response) |
| ประเภท/วันที่จัดตั้ง/ทุน/วัตถุประสงค์ | มีใน schema ที่ประกาศ | มีครบ | PASS |

## 7. ทดสอบแปลงเป็น Company Snapshot เดิมบน Local

สคริปต์: `local-snapshot-test.ts`

ผล:
- แปลง response เป็นโครงสร้าง snapshot ที่ใช้ field เดิม (`provider`, `source_reference`, `fetched_at`, `verified_at`, `company`, `person_identity`, `linking_authority`) สำเร็จ
- เขียนลง `business_profiles.registry_snapshot` บน Local Supabase (`dnaos-clean-v2`) แบบชั่วคราว
- อ่านกลับได้ `registration_number = 0405569002851` และชื่อบริษัทตรงกับ response
- `deriveCompanyLegalIdentity` ให้สถานะ `PENDING` ไม่ใช่ `VERIFIED`
- `validateRegistryEvidence` ปฏิเสธการยกระดับเป็น Verified ด้วยเหตุผล:
  - `PROVIDER_NOT_ALLOWED` (`DBD_OPENAPI` ไม่ใช่ provider ที่อนุมัติสำหรับ One-Click Verified)
  - `VERIFIED_AT_INVALID` / `SNAPSHOT_VERIFIED_AT_MISMATCH` (Open-DBD ไม่มี verified_at)
  - `PERSON_IDENTITY_EVIDENCE_REQUIRED`
  - `LINKING_AUTHORITY_EVIDENCE_REQUIRED`
- Cleanup สำเร็จ: `test_companies=0`, residual profile rows = 0, `total_profiles=6` (ข้อมูลเดิมไม่เปลี่ยน)
- หลักฐาน: `local-snapshot-test-result.json`

## 8. สรุปสถานะ

### PASS
- ค้นหา resource id จริงจาก dataset metadata ได้ (`bc6ed576-dee1-4b72-b144-e11c8d122e26`)
- ตรวจแล้วว่า resource ไม่รองรับ CKAN datastore_search (`datastore_active=false`, HTTP 404)
- เรียก Open-DBD API จริงรายบริษัทด้วย HTTP GET สำเร็จ HTTP 200
- ข้อมูลเลขทะเบียน ชื่อ สถานะ และที่อยู่ตรงกับคำขอ/ข้อมูลต้นทาง
- แปลง response เป็น Company Snapshot เดิมบน Local และอ่านกลับได้ โดยไม่เขียน Production

### BLOCKED
- **CKAN datastore_search:** ใช้กับ resource นี้ไม่ได้ (HTTP 404) ต้องใช้ path parameter รายบริษัทแทน
- **One-Click Verified Identity:** Open-DBD สาธารณะไม่มีหลักฐานตัวตนบุคคล/อำนาจกรรมการ/ผู้มีอำนาจลงนาม และไม่มี verified_at จึงห้ามแสดง Verified; ต้องใช้ BDEX (สิทธิ์/รหัสจาก DBD) หรือช่องทางที่ได้รับอนุมัติ

### CONFLICT
- Open-DBD ตอบ `Content-Type: text/html; charset=utf-8` แม้ body เป็น JSON — client ต้อง parse JSON โดยไม่พึ่ง content-type อย่างเดียว
- Response ไม่มีรหัสไปรษณีย์และไม่มีข้อมูลกรรมการ/ผู้มีอำนาจลงนาม แม้ dataset metadata กล่าวถึงที่อยู่และข้อมูลทะเบียน

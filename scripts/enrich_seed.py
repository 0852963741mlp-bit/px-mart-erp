#!/usr/bin/env python3
"""
Enrich official 29-table seed data from px-mart-erp-copilot without modifying the skill.
Outputs db/seed.json and db/seed.mysql.sql (MySQL-compatible SQL inserts).
"""
import importlib.util
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKILL_SCRIPTS = ROOT / ".agents" / "skills" / "px-mart-erp-copilot" / "scripts"
CATALOG_PATH = ROOT / ".agents" / "skills" / "px-mart-erp-copilot" / "references" / "schema-catalog.json"

spec = importlib.util.spec_from_file_location("gen_mock", SKILL_SCRIPTS / "generate_mock_data.py")
gen_mock = importlib.util.module_from_spec(spec)
spec.loader.exec_module(gen_mock)


def build_enriched_seed() -> dict:
    seed = gen_mock.build_seed_data("2026-12-13")

    # 1. Enrich HR employees (6 employees across 2 stores + HQ)
    seed["employees"].extend([
        {
            "id": "EMP-005",
            "store_id": "STORE-TPE-002",
            "name": "黃建宏",
            "employee_type": "FULL_TIME",
            "department": "門市管理",
            "phone": "0966-321-789",
            "hire_date": "2020-08-15",
            "employment_status": "ACTIVE",
            "skills": "店長授權,日結覆核,盤點核准",
        },
        {
            "id": "EMP-006",
            "store_id": "STORE-TPE-002",
            "name": "劉佳穎",
            "employee_type": "PART_TIME",
            "department": "收銀課",
            "phone": "0977-555-666",
            "hire_date": "2025-11-01",
            "employment_status": "ACTIVE",
            "skills": "POS收銀,全支付對帳,惜食光貼標",
        },
    ])

    # 2. Enrich Production batches & inventory so ALL 5 products have active stock & batches
    seed["product_batches"].extend([
        {
            "id": "BATCH-VG-20261215",
            "product_id": "PROD-VG-003",
            "supplier_id": "SUP-003",
            "batch_number": "VG-261212-D",
            "manufacture_date": "2026-12-11",
            "expiry_date": "2026-12-16",
            "unit_cost": 35.00,
        },
        {
            "id": "BATCH-BK-20261215",
            "product_id": "PROD-BK-004",
            "supplier_id": "SUP-002",
            "batch_number": "BK-261213-E",
            "manufacture_date": "2026-12-13",
            "expiry_date": "2026-12-15",
            "unit_cost": 21.00,
        },
    ])

    seed["inventory"].extend([
        {
            "id": "INV-TPE001-VG-SF",
            "store_id": "STORE-TPE-001",
            "batch_id": "BATCH-VG-20261215",
            "storage_location": "SALES_FLOOR",
            "quantity": 24,
            "updated_at": "2026-12-13 08:30:00",
        },
        {
            "id": "INV-TPE001-BK-SF",
            "store_id": "STORE-TPE-001",
            "batch_id": "BATCH-BK-20261215",
            "storage_location": "SALES_FLOOR",
            "quantity": 32,
            "updated_at": "2026-12-13 07:45:00",
        },
        {
            "id": "INV-TPE002-WS-SF",
            "store_id": "STORE-TPE-002",
            "batch_id": "BATCH-WS-20261206",
            "storage_location": "SALES_FLOOR",
            "quantity": 12,
            "updated_at": "2026-12-13 09:00:00",
        },
    ])

    seed["purchase_orders"].append({
        "id": "PO-20261211-002",
        "supplier_id": "SUP-002",
        "store_id": "STORE-TPE-001",
        "employee_id": "EMP-002",
        "order_date": "2026-12-11",
        "expected_delivery_date": "2026-12-13",
        "total_amount": 1050.00,
        "order_status": "RECEIVED",
    })
    seed["purchase_order_items"].append({
        "id": "POI-20261211-002-1",
        "purchase_order_id": "PO-20261211-002",
        "product_id": "PROD-BK-004",
        "ordered_qty": 50,
        "unit_cost": 21.00,
        "subtotal_amount": 1050.00,
    })
    seed["receiving_records"].append({
        "id": "RCV-20261213-002",
        "purchase_order_item_id": "POI-20261211-002-1",
        "batch_id": "BATCH-BK-20261215",
        "employee_id": "EMP-002",
        "received_at": "2026-12-13 06:30:00",
        "received_qty": 50,
        "accepted_qty": 50,
        "rejected_qty": 0,
        "inspection_status": "PASSED",
        "rejection_reason": None,
    })

    # 3. Enrich Marketing promotions & orders
    seed["promotions"].append({
        "id": "PROMO-BK-80",
        "name": "全聯阪急麵包晚間 8 折優惠",
        "promo_type": "DISCOUNT_RATE",
        "discount_value": 0.8000,
        "target_condition": "每日 19:00 後全聯阪急現烤麵包系列",
        "start_date": "2026-12-01 19:00:00",
        "end_date": "2026-12-31 23:00:00",
        "is_active": True,
    })

    seed["sales_orders"].extend([
        {
            "id": "ORD-20261213-0003",
            "store_id": "STORE-TPE-001",
            "channel": "POS_STORE",
            "member_id": "MEM-880789",
            "subtotal_amount": 143.00,
            "discount_amount": 7.80,
            "final_amount": 135.20,
            "earned_points": 9,
            "created_at": "2026-12-13 19:15:20",
        },
        {
            "id": "ORD-20261213-0004",
            "store_id": "STORE-TPE-002",
            "channel": "POS_STORE",
            "member_id": "MEM-880901",
            "subtotal_amount": 198.00,
            "discount_amount": 0.00,
            "final_amount": 198.00,
            "earned_points": 9,
            "created_at": "2026-12-13 20:05:11",
        },
    ])
    seed["sales_order_items"].extend([
        {
            "id": "SOI-0003-1",
            "order_id": "ORD-20261213-0003",
            "product_id": "PROD-VG-003",
            "batch_id": "BATCH-VG-20261215",
            "quantity": 1,
            "unit_price": 65.00,
            "applied_promo_id": None,
        },
        {
            "id": "SOI-0003-2",
            "order_id": "ORD-20261213-0003",
            "product_id": "PROD-BK-004",
            "batch_id": "BATCH-BK-20261215",
            "quantity": 2,
            "unit_price": 31.20,
            "applied_promo_id": "PROMO-BK-80",
        },
        {
            "id": "SOI-0004-1",
            "order_id": "ORD-20261213-0004",
            "product_id": "PROD-WS-001",
            "batch_id": "BATCH-WS-20261206",
            "quantity": 2,
            "unit_price": 99.00,
            "applied_promo_id": None,
        },
    ])

    # 4. Enrich HR schedules / salary
    seed["salary_records"].append({
        "id": "SAL-202611-EMP006",
        "employee_id": "EMP-006",
        "store_id": "STORE-TPE-002",
        "salary_year": 2026,
        "salary_month": 11,
        "base_salary": None,
        "hourly_rate": 195.00,
        "total_work_hours": 80.00,
        "overtime_hours": 2.00,
        "overtime_pay": 522.00,
        "attendance_bonus": 0.00,
        "other_allowance": 300.00,
        "total_deduction": 380.00,
        "net_salary": 16042.00,
        "payment_status": "CONFIRMED",
    })

    # 5. Enrich Finance (User's primary module!)
    seed["chart_of_accounts"].extend([
        {
            "id": "COA-2171",
            "account_code": "2171",
            "account_name": "應付薪資",
            "account_type": "LIABILITY",
            "parent_account_id": None,
            "normal_balance": "CREDIT",
            "is_active": True,
        },
        {
            "id": "COA-3101",
            "account_code": "3101",
            "account_name": "業主資本",
            "account_type": "EQUITY",
            "parent_account_id": None,
            "normal_balance": "CREDIT",
            "is_active": True,
        },
        {
            "id": "COA-4201",
            "account_code": "4201",
            "account_name": "盤盈收入",
            "account_type": "REVENUE",
            "parent_account_id": None,
            "normal_balance": "CREDIT",
            "is_active": True,
        },
        {
            "id": "COA-5110",
            "account_code": "5110",
            "account_name": "銷貨成本",
            "account_type": "EXPENSE",
            "parent_account_id": None,
            "normal_balance": "DEBIT",
            "is_active": True,
        },
        {
            "id": "COA-6201",
            "account_code": "6201",
            "account_name": "門市水電與冷鏈維運費",
            "account_type": "EXPENSE",
            "parent_account_id": None,
            "normal_balance": "DEBIT",
            "is_active": True,
        },
    ])

    # Add closed November period so period-lock demo is immediately visible
    seed["accounting_periods"].insert(0, {
        "id": "AP-2026-11",
        "period_year": 2026,
        "period_month": 11,
        "start_date": "2026-11-01",
        "end_date": "2026-11-30",
        "period_status": "CLOSED",
        "closed_by": "EMP-004",
        "closed_at": "2026-12-02 18:00:00",
    })

    # Additional sales_payments
    seed["sales_payments"].extend([
        {
            "id": "SPAY-20261213-0003",
            "order_id": "ORD-20261213-0003",
            "payment_method": "CASH",
            "transaction_type": "PAYMENT",
            "amount": 135.20,
            "payment_status": "SUCCESS",
            "transaction_reference": "POS-CASH-0031",
            "paid_at": "2026-12-13 19:15:25",
        },
        {
            "id": "SPAY-20261213-0004",
            "order_id": "ORD-20261213-0004",
            "payment_method": "E_PAYMENT",
            "transaction_type": "PAYMENT",
            "amount": 198.00,
            "payment_status": "SUCCESS",
            "transaction_reference": "PXPLUS-772104",
            "paid_at": "2026-12-13 20:05:16",
        },
    ])

    # Add a PENDING_REVIEW daily closing for STORE-TPE-002 (cash shortage -50) so supervisor review workflow shines!
    seed["store_daily_closings"].insert(0, {
        "id": "CLOSE-TPE002-20261213",
        "store_id": "STORE-TPE-002",
        "business_date": "2026-12-13",
        "opening_cash_amount": 10000.00,
        "system_cash_amount": 12450.00,
        "counted_cash_amount": 12400.00,
        "cash_difference": -50.00,
        "system_card_amount": 1820.00,
        "actual_card_amount": 1820.00,
        "system_e_payment_amount": 960.00,
        "actual_e_payment_amount": 960.00,
        "closing_status": "PENDING_REVIEW",
        "closed_by": "EMP-006",
        "reviewed_by": None,
        "closed_at": None,
    })

    # Additional expenses (PENDING & APPROVED)
    seed["expense_records"].extend([
        {
            "id": "EXP-20261213-002",
            "store_id": "STORE-TPE-002",
            "submitted_by": "EMP-005",
            "expense_date": "2026-12-13",
            "expense_category": "生鮮包裝耗材費",
            "description": "惜食光標籤貼紙與生鮮保鮮膜補充",
            "amount": 950.00,
            "payment_method": "PETTY_CASH",
            "receipt_number": "CD-55221100",
            "expense_status": "APPROVED",
            "approved_by": "EMP-004",
            "paid_at": None,
        },
        {
            "id": "EXP-20261213-003",
            "store_id": None,
            "submitted_by": "EMP-004",
            "expense_date": "2026-12-13",
            "expense_category": "總部資訊維運費",
            "description": "POS 收銀機熱感紙箱購（跨店分攤）",
            "amount": 4200.00,
            "payment_method": "BANK_TRANSFER",
            "receipt_number": "EF-99881122",
            "expense_status": "PENDING",
            "approved_by": None,
            "paid_at": None,
        },
    ])

    # Additional AP invoices
    seed["accounts_payable"].extend([
        {
            "id": "AP-20261213-002",
            "supplier_id": "SUP-002",
            "purchase_order_id": "PO-20261211-002",
            "invoice_number": "GH-11223344",
            "invoice_date": "2026-12-13",
            "due_date": "2026-12-28",
            "invoice_amount": 1050.00,
            "payable_status": "UNPAID",
            "created_at": "2026-12-13 08:00:00",
        },
        {
            "id": "AP-20261201-003",
            "supplier_id": "SUP-003",
            "purchase_order_id": None,
            "invoice_number": "IJ-44556677",
            "invoice_date": "2026-12-01",
            "due_date": "2026-12-31",
            "invoice_amount": 2800.00,
            "payable_status": "PAID",
            "created_at": "2026-12-01 10:00:00",
        },
    ])
    seed["accounts_payable_payments"].append({
        "id": "APP-20261210-002",
        "payable_id": "AP-20261201-003",
        "paid_by": "EMP-004",
        "payment_date": "2026-12-10",
        "payment_method": "BANK_TRANSFER",
        "paid_amount": 2800.00,
        "transaction_reference": "WIRE-20261210-0102",
    })

    # Additional balanced Journal Entries covering PURCHASE, PAYROLL, EXPENSE
    seed["journal_entries"].extend([
        {
            "id": "JE-20261213-0003",
            "voucher_no": "VCH-20261213-0003",
            "voucher_date": "2026-12-13",
            "accounting_period_id": "AP-2026-12",
            "store_id": "STORE-TPE-001",
            "source_type": "PURCHASE",
            "source_id": "AP-20261213-002",
            "description": "全聯阪急麵包進貨驗收立帳 (GH-11223344)",
            "created_by": "EMP-004",
            "approved_by": "EMP-004",
            "approved_at": "2026-12-13 08:15:00",
            "posting_status": "POSTED",
            "posted_at": "2026-12-13 08:16:00",
        },
        {
            "id": "JE-20261213-0004",
            "voucher_no": "VCH-20261213-0004",
            "voucher_date": "2026-12-13",
            "accounting_period_id": "AP-2026-12",
            "store_id": "STORE-TPE-001",
            "source_type": "EXPENSE",
            "source_id": "EXP-20261206-001",
            "description": "台北大安店水電冷鏈維修費零用金付款",
            "created_by": "EMP-004",
            "approved_by": "EMP-004",
            "approved_at": "2026-12-13 15:05:00",
            "posting_status": "POSTED",
            "posted_at": "2026-12-13 15:06:00",
        },
        {
            "id": "JE-20261212-0005",
            "voucher_no": "VCH-20261212-0005",
            "voucher_date": "2026-12-12",
            "accounting_period_id": "AP-2026-12",
            "store_id": "STORE-TPE-001",
            "source_type": "PAYROLL",
            "source_id": "SAL-202611-EMP002",
            "description": "林雅婷 2026/11 薪資撥款入帳",
            "created_by": "EMP-004",
            "approved_by": "EMP-004",
            "approved_at": "2026-12-12 10:05:00",
            "posting_status": "POSTED",
            "posted_at": "2026-12-12 10:06:00",
        },
    ])
    seed["journal_entry_lines"].extend([
        {
            "id": "JEL-0003-1",
            "journal_entry_id": "JE-20261213-0003",
            "account_id": "COA-1140",
            "debit_amount": 1050.00,
            "credit_amount": 0.00,
            "line_description": "阪急麵包驗收合格入庫存貨",
        },
        {
            "id": "JEL-0003-2",
            "journal_entry_id": "JE-20261213-0003",
            "account_id": "COA-2141",
            "debit_amount": 0.00,
            "credit_amount": 1050.00,
            "line_description": "應付全聯阪急烘焙貨款",
        },
        {
            "id": "JEL-0004-1",
            "journal_entry_id": "JE-20261213-0004",
            "account_id": "COA-6201",
            "debit_amount": 1800.00,
            "credit_amount": 0.00,
            "line_description": "門市冷鏈開放櫃濾網清潔費",
        },
        {
            "id": "JEL-0004-2",
            "journal_entry_id": "JE-20261213-0004",
            "account_id": "COA-1101",
            "debit_amount": 0.00,
            "credit_amount": 1800.00,
            "line_description": "零用金支付門市維運費",
        },
        {
            "id": "JEL-0005-1",
            "journal_entry_id": "JE-20261212-0005",
            "account_id": "COA-6101",
            "debit_amount": 39000.00,
            "credit_amount": 0.00,
            "line_description": "認列生鮮部正職薪資費用",
        },
        {
            "id": "JEL-0005-2",
            "journal_entry_id": "JE-20261212-0005",
            "account_id": "COA-1101",
            "debit_amount": 0.00,
            "credit_amount": 39000.00,
            "line_description": "銀行轉帳撥付薪資",
        },
    ])

    return seed


def main():
    catalog = json.loads(CATALOG_PATH.read_text(encoding="utf-8"))
    seed = build_enriched_seed()

    (ROOT / "db" / "seed.json").write_text(json.dumps(seed, ensure_ascii=False, indent=2), encoding="utf-8")
    sql_text = gen_mock.format_as_sql(seed, catalog["ddl_creation_order"])
    (ROOT / "db" / "seed.sql").write_text(sql_text, encoding="utf-8")

    # MySQL-compatible seed SQL (SET FOREIGN_KEY_CHECKS=0 + standard INSERTs + SET NAMES utf8mb4)
    mysql_seed = "SET NAMES utf8mb4;\nSET FOREIGN_KEY_CHECKS = 0;\n\n" + sql_text + "\nSET FOREIGN_KEY_CHECKS = 1;\n"
    (ROOT / "db" / "seed.mysql.sql").write_text(mysql_seed, encoding="utf-8")
    print("Generated enriched db/seed.json, db/seed.sql, db/seed.mysql.sql")


if __name__ == "__main__":
    main()

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- =============================================================================
-- PX Mart ERP Realistic Seed Data (SQL INSERT)
-- Generated in FK topological order for PostgreSQL / MySQL compatibility
-- =============================================================================

-- employees (6 rows)
INSERT INTO employees (id, store_id, name, employee_type, department, phone, hire_date, employment_status, skills) VALUES ('EMP-001', 'STORE-TPE-001', '陳志明', 'FULL_TIME', '門市管理', '0912-345-678', '2022-03-01', 'ACTIVE', '店長授權,POS覆核,盤點核准,日結覆核');
INSERT INTO employees (id, store_id, name, employee_type, department, phone, hire_date, employment_status, skills) VALUES ('EMP-002', 'STORE-TPE-001', '林雅婷', 'FULL_TIME', '生鮮部', '0922-111-222', '2023-07-15', 'ACTIVE', '生鮮驗收,惜食光貼標,冷鏈管理');
INSERT INTO employees (id, store_id, name, employee_type, department, phone, hire_date, employment_status, skills) VALUES ('EMP-003', 'STORE-TPE-001', '王小明', 'PART_TIME', '收銀課', '0933-444-555', '2025-09-01', 'ACTIVE', 'POS收銀,小時達揀貨,賣場補貨');
INSERT INTO employees (id, store_id, name, employee_type, department, phone, hire_date, employment_status, skills) VALUES ('EMP-004', 'STORE-HQ-000', '張美玲', 'FULL_TIME', '財務部', '0955-888-999', '2021-05-10', 'ACTIVE', '總帳過帳,應付帳款,薪資撥款,關帳覆核');
INSERT INTO employees (id, store_id, name, employee_type, department, phone, hire_date, employment_status, skills) VALUES ('EMP-005', 'STORE-TPE-002', '黃建宏', 'FULL_TIME', '門市管理', '0966-321-789', '2020-08-15', 'ACTIVE', '店長授權,日結覆核,盤點核准');
INSERT INTO employees (id, store_id, name, employee_type, department, phone, hire_date, employment_status, skills) VALUES ('EMP-006', 'STORE-TPE-002', '劉佳穎', 'PART_TIME', '收銀課', '0977-555-666', '2025-11-01', 'ACTIVE', 'POS收銀,全支付對帳,惜食光貼標');

-- products (5 rows)
INSERT INTO products (id, barcode, name, category, unit, storage_type, shelf_life_days, selling_price, is_active) VALUES ('PROD-WS-001', '4710018123456', 'We Sweet 鮮奶捲', '冷藏甜點', '盒', 'CHILLED', 4, 99.0, TRUE);
INSERT INTO products (id, barcode, name, category, unit, storage_type, shelf_life_days, selling_price, is_active) VALUES ('PROD-MK-002', '4710105012345', '光泉全脂鮮乳 936ml', '冷藏乳品', '瓶', 'CHILLED', 12, 86.0, TRUE);
INSERT INTO products (id, barcode, name, category, unit, storage_type, shelf_life_days, selling_price, is_active) VALUES ('PROD-VG-003', '4719888000112', '產銷履歷有機高麗菜', '生鮮蔬果', '顆', 'CHILLED', 5, 65.0, TRUE);
INSERT INTO products (id, barcode, name, category, unit, storage_type, shelf_life_days, selling_price, is_active) VALUES ('PROD-BK-004', '4710099556677', '全聯阪急麵包 奶酥菠蘿', '烘焙麵包', '個', 'AMBIENT', 2, 39.0, TRUE);
INSERT INTO products (id, barcode, name, category, unit, storage_type, shelf_life_days, selling_price, is_active) VALUES ('PROD-FZ-005', '4710222334455', '灣仔碼頭高麗菜豬肉水餃', '冷凍食品', '包', 'FROZEN', 180, 135.0, TRUE);

-- suppliers (3 rows)
INSERT INTO suppliers (id, name, tax_id, contact_name, phone, address, payment_terms, supplier_status) VALUES ('SUP-001', '光泉牧場股份有限公司', '04313172', '吳經理', '02-2798-1234', '台北市內湖區瑞光路502號', '月結30天', 'ACTIVE');
INSERT INTO suppliers (id, name, tax_id, contact_name, phone, address, payment_terms, supplier_status) VALUES ('SUP-002', '全聯阪急烘焙中央工廠', '53928174', '許廠長', '03-321-8899', '桃園市蘆竹區南崁路二段88號', '月結15天', 'ACTIVE');
INSERT INTO suppliers (id, name, tax_id, contact_name, phone, address, payment_terms, supplier_status) VALUES ('SUP-003', '雲林西螺產銷班農產公司', '28471920', '李班長', '05-586-2211', '雲林縣西螺鎮振興路100號', '月結30天', 'ACTIVE');

-- product_batches (6 rows)
INSERT INTO product_batches (id, product_id, supplier_id, batch_number, manufacture_date, expiry_date, unit_cost) VALUES ('BATCH-WS-20261206', 'PROD-WS-001', 'SUP-002', 'WS-261202-A', '2026-12-10', '2026-12-13', 58.0);
INSERT INTO product_batches (id, product_id, supplier_id, batch_number, manufacture_date, expiry_date, unit_cost) VALUES ('BATCH-MK-20261207', 'PROD-MK-002', 'SUP-001', 'KC-261126-B', '2026-12-10', '2026-12-14', 55.0);
INSERT INTO product_batches (id, product_id, supplier_id, batch_number, manufacture_date, expiry_date, unit_cost) VALUES ('BATCH-VG-EXPIRED', 'PROD-VG-003', 'SUP-003', 'VG-261130-C', '2026-12-10', '2026-12-12', 35.0);
INSERT INTO product_batches (id, product_id, supplier_id, batch_number, manufacture_date, expiry_date, unit_cost) VALUES ('BATCH-FZ-20270601', 'PROD-FZ-005', 'SUP-001', 'WC-261201-F', '2026-12-10', '2026-12-20', 88.0);
INSERT INTO product_batches (id, product_id, supplier_id, batch_number, manufacture_date, expiry_date, unit_cost) VALUES ('BATCH-VG-20261215', 'PROD-VG-003', 'SUP-003', 'VG-261212-D', '2026-12-11', '2026-12-16', 35.0);
INSERT INTO product_batches (id, product_id, supplier_id, batch_number, manufacture_date, expiry_date, unit_cost) VALUES ('BATCH-BK-20261215', 'PROD-BK-004', 'SUP-002', 'BK-261213-E', '2026-12-13', '2026-12-15', 21.0);

-- promotions (4 rows)
INSERT INTO promotions (id, name, promo_type, discount_value, target_condition, start_date, end_date, is_active) VALUES ('PROMO-XSG-60', '惜食光6折（當日16:00後即期品）', 'DISCOUNT_RATE', 0.6, 'product_batches.expiry_date <= 8小時內到期之冷藏生鮮/甜點', '2026-12-13 16:00:00', '2026-12-13 23:00:00', TRUE);
INSERT INTO promotions (id, name, promo_type, discount_value, target_condition, start_date, end_date, is_active) VALUES ('PROMO-XSG-80', '惜食光8折（24小時內即期品）', 'DISCOUNT_RATE', 0.8, 'product_batches.expiry_date 剩餘 8~24 小時之冷藏乳品/生鮮', '2026-12-13 08:00:00', '2026-12-14 23:00:00', TRUE);
INSERT INTO promotions (id, name, promo_type, discount_value, target_condition, start_date, end_date, is_active) VALUES ('PROMO-WKND-PTS3', '週末 PX Pay 福利點數 3 倍送', 'POINTS_MULTIPLIER', 3.0, '週六日單筆實收滿 100 元且具 member_id', '2026-12-13 00:00:00', '2026-12-14 23:59:59', TRUE);
INSERT INTO promotions (id, name, promo_type, discount_value, target_condition, start_date, end_date, is_active) VALUES ('PROMO-BK-80', '全聯阪急麵包晚間 8 折優惠', 'DISCOUNT_RATE', 0.8, '每日 19:00 後全聯阪急現烤麵包系列', '2026-12-01 19:00:00', '2026-12-31 23:00:00', TRUE);

-- sales_orders (4 rows)
INSERT INTO sales_orders (id, store_id, channel, member_id, subtotal_amount, discount_amount, final_amount, earned_points, created_at) VALUES ('ORD-20261206-0001', 'STORE-TPE-001', 'POS_STORE', 'MEM-880123', 185.0, 56.8, 128.2, 9, '2026-12-13 17:25:10');
INSERT INTO sales_orders (id, store_id, channel, member_id, subtotal_amount, discount_amount, final_amount, earned_points, created_at) VALUES ('ORD-20261206-0002', 'STORE-TPE-001', 'PX_GO_DELIVERY', 'MEM-880456', 270.0, 0.0, 270.0, 18, '2026-12-13 18:10:45');
INSERT INTO sales_orders (id, store_id, channel, member_id, subtotal_amount, discount_amount, final_amount, earned_points, created_at) VALUES ('ORD-20261213-0003', 'STORE-TPE-001', 'POS_STORE', 'MEM-880789', 143.0, 7.8, 135.2, 9, '2026-12-13 19:15:20');
INSERT INTO sales_orders (id, store_id, channel, member_id, subtotal_amount, discount_amount, final_amount, earned_points, created_at) VALUES ('ORD-20261213-0004', 'STORE-TPE-002', 'POS_STORE', 'MEM-880901', 198.0, 0.0, 198.0, 9, '2026-12-13 20:05:11');

-- sales_order_items (6 rows)
INSERT INTO sales_order_items (id, order_id, product_id, batch_id, quantity, unit_price, applied_promo_id) VALUES ('SOI-0001-1', 'ORD-20261206-0001', 'PROD-WS-001', 'BATCH-WS-20261206', 1, 59.4, 'PROMO-XSG-60');
INSERT INTO sales_order_items (id, order_id, product_id, batch_id, quantity, unit_price, applied_promo_id) VALUES ('SOI-0001-2', 'ORD-20261206-0001', 'PROD-MK-002', 'BATCH-MK-20261207', 1, 68.8, 'PROMO-XSG-80');
INSERT INTO sales_order_items (id, order_id, product_id, batch_id, quantity, unit_price, applied_promo_id) VALUES ('SOI-0002-1', 'ORD-20261206-0002', 'PROD-FZ-005', 'BATCH-FZ-20270601', 2, 135.0, NULL);
INSERT INTO sales_order_items (id, order_id, product_id, batch_id, quantity, unit_price, applied_promo_id) VALUES ('SOI-0003-1', 'ORD-20261213-0003', 'PROD-VG-003', 'BATCH-VG-20261215', 1, 65.0, NULL);
INSERT INTO sales_order_items (id, order_id, product_id, batch_id, quantity, unit_price, applied_promo_id) VALUES ('SOI-0003-2', 'ORD-20261213-0003', 'PROD-BK-004', 'BATCH-BK-20261215', 2, 31.2, 'PROMO-BK-80');
INSERT INTO sales_order_items (id, order_id, product_id, batch_id, quantity, unit_price, applied_promo_id) VALUES ('SOI-0004-1', 'ORD-20261213-0004', 'PROD-WS-001', 'BATCH-WS-20261206', 2, 99.0, NULL);

-- scrap_records (1 rows)
INSERT INTO scrap_records (id, store_id, product_id, batch_id, scrap_qty, cost_loss, reason, created_at) VALUES ('SCRAP-20261206-001', 'STORE-TPE-001', 'PROD-VG-003', 'BATCH-VG-EXPIRED', 4, 140.0, '過期報廢（葉菜枯黃逾效期）', '2026-12-13 21:30:00');

-- work_schedules (2 rows)
INSERT INTO work_schedules (id, employee_id, store_id, work_date, shift_type, start_time, end_time, department) VALUES ('SCH-20261206-01', 'EMP-002', 'STORE-TPE-001', '2026-12-13', 'MORNING', '07:30:00', '16:30:00', '生鮮部');
INSERT INTO work_schedules (id, employee_id, store_id, work_date, shift_type, start_time, end_time, department) VALUES ('SCH-20261206-02', 'EMP-003', 'STORE-TPE-001', '2026-12-13', 'EVENING', '14:00:00', '22:00:00', '收銀課');

-- attendance_records (2 rows)
INSERT INTO attendance_records (id, employee_id, schedule_id, clock_in, clock_out, actual_work_hours, overtime_hours, attendance_status) VALUES ('ATT-20261206-01', 'EMP-002', 'SCH-20261206-01', '2026-12-13 07:28:00', '2026-12-13 17:30:00', 9.0, 1.0, 'NORMAL');
INSERT INTO attendance_records (id, employee_id, schedule_id, clock_in, clock_out, actual_work_hours, overtime_hours, attendance_status) VALUES ('ATT-20261206-02', 'EMP-003', 'SCH-20261206-02', '2026-12-13 13:57:00', '2026-12-13 22:05:00', 8.0, 0.0, 'NORMAL');

-- support_records (1 rows)
INSERT INTO support_records (id, employee_id, original_store_id, support_store_id, original_department, support_department, support_date, start_time, end_time, support_hours, support_status) VALUES ('SUPP-20261206-01', 'EMP-002', 'STORE-TPE-001', 'STORE-TPE-002', '生鮮部', '生鮮部', '2026-12-13', '13:00:00', '16:00:00', 3.0, 'COMPLETED');

-- salary_records (3 rows)
INSERT INTO salary_records (id, employee_id, store_id, salary_year, salary_month, base_salary, hourly_rate, total_work_hours, overtime_hours, overtime_pay, attendance_bonus, other_allowance, total_deduction, net_salary, payment_status) VALUES ('SAL-202611-EMP002', 'EMP-002', 'STORE-TPE-001', 2026, 11, 36000.0, NULL, 176.0, 4.0, 804.0, 2000.0, 1500.0, 1304.0, 39000.0, 'PAID');
INSERT INTO salary_records (id, employee_id, store_id, salary_year, salary_month, base_salary, hourly_rate, total_work_hours, overtime_hours, overtime_pay, attendance_bonus, other_allowance, total_deduction, net_salary, payment_status) VALUES ('SAL-202611-EMP003', 'EMP-003', 'STORE-TPE-001', 2026, 11, NULL, 195.0, 96.0, 0.0, 0.0, 0.0, 500.0, 420.0, 18800.0, 'CONFIRMED');
INSERT INTO salary_records (id, employee_id, store_id, salary_year, salary_month, base_salary, hourly_rate, total_work_hours, overtime_hours, overtime_pay, attendance_bonus, other_allowance, total_deduction, net_salary, payment_status) VALUES ('SAL-202611-EMP006', 'EMP-006', 'STORE-TPE-002', 2026, 11, NULL, 195.0, 80.0, 2.0, 522.0, 0.0, 300.0, 380.0, 16042.0, 'CONFIRMED');

-- purchase_orders (2 rows)
INSERT INTO purchase_orders (id, supplier_id, store_id, employee_id, order_date, expected_delivery_date, total_amount, order_status) VALUES ('PO-20261203-001', 'SUP-001', 'STORE-TPE-001', 'EMP-002', '2026-12-10', '2026-12-12', 5500.0, 'RECEIVED');
INSERT INTO purchase_orders (id, supplier_id, store_id, employee_id, order_date, expected_delivery_date, total_amount, order_status) VALUES ('PO-20261211-002', 'SUP-002', 'STORE-TPE-001', 'EMP-002', '2026-12-11', '2026-12-13', 1050.0, 'RECEIVED');

-- purchase_order_items (2 rows)
INSERT INTO purchase_order_items (id, purchase_order_id, product_id, ordered_qty, unit_cost, subtotal_amount) VALUES ('POI-20261203-001-1', 'PO-20261203-001', 'PROD-MK-002', 100, 55.0, 5500.0);
INSERT INTO purchase_order_items (id, purchase_order_id, product_id, ordered_qty, unit_cost, subtotal_amount) VALUES ('POI-20261211-002-1', 'PO-20261211-002', 'PROD-BK-004', 50, 21.0, 1050.0);

-- receiving_records (2 rows)
INSERT INTO receiving_records (id, purchase_order_item_id, batch_id, employee_id, received_at, received_qty, accepted_qty, rejected_qty, inspection_status, rejection_reason) VALUES ('RCV-20261205-001', 'POI-20261203-001-1', 'BATCH-MK-20261207', 'EMP-002', '2026-12-12 06:45:00', 100, 98, 2, 'PARTIAL_PASS', '2瓶外包裝凹損退回供應商');
INSERT INTO receiving_records (id, purchase_order_item_id, batch_id, employee_id, received_at, received_qty, accepted_qty, rejected_qty, inspection_status, rejection_reason) VALUES ('RCV-20261213-002', 'POI-20261211-002-1', 'BATCH-BK-20261215', 'EMP-002', '2026-12-13 06:30:00', 50, 50, 0, 'PASSED', NULL);

-- inventory (7 rows)
INSERT INTO inventory (id, store_id, batch_id, storage_location, quantity, updated_at) VALUES ('INV-TPE001-WS-SF', 'STORE-TPE-001', 'BATCH-WS-20261206', 'SALES_FLOOR', 6, '2026-12-13 17:25:10');
INSERT INTO inventory (id, store_id, batch_id, storage_location, quantity, updated_at) VALUES ('INV-TPE001-MK-WH', 'STORE-TPE-001', 'BATCH-MK-20261207', 'WAREHOUSE', 58, '2026-12-13 09:00:00');
INSERT INTO inventory (id, store_id, batch_id, storage_location, quantity, updated_at) VALUES ('INV-TPE001-MK-SF', 'STORE-TPE-001', 'BATCH-MK-20261207', 'SALES_FLOOR', 39, '2026-12-13 17:25:10');
INSERT INTO inventory (id, store_id, batch_id, storage_location, quantity, updated_at) VALUES ('INV-TPE001-FZ-SF', 'STORE-TPE-001', 'BATCH-FZ-20270601', 'SALES_FLOOR', 28, '2026-12-13 18:10:45');
INSERT INTO inventory (id, store_id, batch_id, storage_location, quantity, updated_at) VALUES ('INV-TPE001-VG-SF', 'STORE-TPE-001', 'BATCH-VG-20261215', 'SALES_FLOOR', 24, '2026-12-13 08:30:00');
INSERT INTO inventory (id, store_id, batch_id, storage_location, quantity, updated_at) VALUES ('INV-TPE001-BK-SF', 'STORE-TPE-001', 'BATCH-BK-20261215', 'SALES_FLOOR', 32, '2026-12-13 07:45:00');
INSERT INTO inventory (id, store_id, batch_id, storage_location, quantity, updated_at) VALUES ('INV-TPE002-WS-SF', 'STORE-TPE-002', 'BATCH-WS-20261206', 'SALES_FLOOR', 12, '2026-12-13 09:00:00');

-- replenishment_records (1 rows)
INSERT INTO replenishment_records (id, store_id, batch_id, employee_id, source_location, destination_location, replenishment_qty, replenished_at) VALUES ('REP-20261206-001', 'STORE-TPE-001', 'BATCH-MK-20261207', 'EMP-003', 'WAREHOUSE', 'SALES_FLOOR', 40, '2026-12-13 09:00:00');

-- stock_counts (1 rows)
INSERT INTO stock_counts (id, store_id, employee_id, count_date, count_status, approved_by, approved_at) VALUES ('SC-20261206-001', 'STORE-TPE-001', 'EMP-002', '2026-12-13', 'APPROVED', 'EMP-001', '2026-12-13 22:15:00');

-- stock_count_items (1 rows)
INSERT INTO stock_count_items (id, stock_count_id, inventory_id, book_qty, actual_qty, difference_qty, difference_reason) VALUES ('SCI-20261206-001-1', 'SC-20261206-001', 'INV-TPE001-MK-SF', 39, 38, -1, '賣場冷藏櫃破損1瓶未即時登記');

-- chart_of_accounts (12 rows)
INSERT INTO chart_of_accounts (id, account_code, account_name, account_type, parent_account_id, normal_balance, is_active) VALUES ('COA-1101', '1101', '現金與銀行存款', 'ASSET', NULL, 'DEBIT', TRUE);
INSERT INTO chart_of_accounts (id, account_code, account_name, account_type, parent_account_id, normal_balance, is_active) VALUES ('COA-1131', '1131', '應收信用卡與電子支付款項', 'ASSET', NULL, 'DEBIT', TRUE);
INSERT INTO chart_of_accounts (id, account_code, account_name, account_type, parent_account_id, normal_balance, is_active) VALUES ('COA-1140', '1140', '存貨', 'ASSET', NULL, 'DEBIT', TRUE);
INSERT INTO chart_of_accounts (id, account_code, account_name, account_type, parent_account_id, normal_balance, is_active) VALUES ('COA-2141', '2141', '應付帳款', 'LIABILITY', NULL, 'CREDIT', TRUE);
INSERT INTO chart_of_accounts (id, account_code, account_name, account_type, parent_account_id, normal_balance, is_active) VALUES ('COA-4101', '4101', '銷貨收入', 'REVENUE', NULL, 'CREDIT', TRUE);
INSERT INTO chart_of_accounts (id, account_code, account_name, account_type, parent_account_id, normal_balance, is_active) VALUES ('COA-5120', '5120', '存貨報廢損失', 'EXPENSE', NULL, 'DEBIT', TRUE);
INSERT INTO chart_of_accounts (id, account_code, account_name, account_type, parent_account_id, normal_balance, is_active) VALUES ('COA-6101', '6101', '薪資費用', 'EXPENSE', NULL, 'DEBIT', TRUE);
INSERT INTO chart_of_accounts (id, account_code, account_name, account_type, parent_account_id, normal_balance, is_active) VALUES ('COA-2171', '2171', '應付薪資', 'LIABILITY', NULL, 'CREDIT', TRUE);
INSERT INTO chart_of_accounts (id, account_code, account_name, account_type, parent_account_id, normal_balance, is_active) VALUES ('COA-3101', '3101', '業主資本', 'EQUITY', NULL, 'CREDIT', TRUE);
INSERT INTO chart_of_accounts (id, account_code, account_name, account_type, parent_account_id, normal_balance, is_active) VALUES ('COA-4201', '4201', '盤盈收入', 'REVENUE', NULL, 'CREDIT', TRUE);
INSERT INTO chart_of_accounts (id, account_code, account_name, account_type, parent_account_id, normal_balance, is_active) VALUES ('COA-5110', '5110', '銷貨成本', 'EXPENSE', NULL, 'DEBIT', TRUE);
INSERT INTO chart_of_accounts (id, account_code, account_name, account_type, parent_account_id, normal_balance, is_active) VALUES ('COA-6201', '6201', '門市水電與冷鏈維運費', 'EXPENSE', NULL, 'DEBIT', TRUE);

-- accounting_periods (2 rows)
INSERT INTO accounting_periods (id, period_year, period_month, start_date, end_date, period_status, closed_by, closed_at) VALUES ('AP-2026-11', 2026, 11, '2026-11-01', '2026-11-30', 'CLOSED', 'EMP-004', '2026-12-02 18:00:00');
INSERT INTO accounting_periods (id, period_year, period_month, start_date, end_date, period_status, closed_by, closed_at) VALUES ('AP-2026-12', 2026, 12, '2026-12-01', '2026-12-31', 'OPEN', NULL, NULL);

-- journal_entries (5 rows)
INSERT INTO journal_entries (id, voucher_no, voucher_date, accounting_period_id, store_id, source_type, source_id, description, created_by, approved_by, approved_at, posting_status, posted_at) VALUES ('JE-20261206-0001', 'VCH-20261206-0001', '2026-12-13', 'AP-2026-12', 'STORE-TPE-001', 'SALES', 'ORD-20261206-0001', '台北大安店 POS 惜食光銷貨入帳', 'EMP-004', 'EMP-004', '2026-12-13 22:30:00', 'POSTED', '2026-12-13 22:31:00');
INSERT INTO journal_entries (id, voucher_no, voucher_date, accounting_period_id, store_id, source_type, source_id, description, created_by, approved_by, approved_at, posting_status, posted_at) VALUES ('JE-20261206-0002', 'VCH-20261206-0002', '2026-12-13', 'AP-2026-12', 'STORE-TPE-001', 'SCRAP', 'SCRAP-20261206-001', '台北大安店生鮮過期報廢成本認列', 'EMP-004', 'EMP-004', '2026-12-13 22:35:00', 'POSTED', '2026-12-13 22:36:00');
INSERT INTO journal_entries (id, voucher_no, voucher_date, accounting_period_id, store_id, source_type, source_id, description, created_by, approved_by, approved_at, posting_status, posted_at) VALUES ('JE-20261213-0003', 'VCH-20261213-0003', '2026-12-13', 'AP-2026-12', 'STORE-TPE-001', 'PURCHASE', 'AP-20261213-002', '全聯阪急麵包進貨驗收立帳 (GH-11223344)', 'EMP-004', 'EMP-004', '2026-12-13 08:15:00', 'POSTED', '2026-12-13 08:16:00');
INSERT INTO journal_entries (id, voucher_no, voucher_date, accounting_period_id, store_id, source_type, source_id, description, created_by, approved_by, approved_at, posting_status, posted_at) VALUES ('JE-20261213-0004', 'VCH-20261213-0004', '2026-12-13', 'AP-2026-12', 'STORE-TPE-001', 'EXPENSE', 'EXP-20261206-001', '台北大安店水電冷鏈維修費零用金付款', 'EMP-004', 'EMP-004', '2026-12-13 15:05:00', 'POSTED', '2026-12-13 15:06:00');
INSERT INTO journal_entries (id, voucher_no, voucher_date, accounting_period_id, store_id, source_type, source_id, description, created_by, approved_by, approved_at, posting_status, posted_at) VALUES ('JE-20261212-0005', 'VCH-20261212-0005', '2026-12-12', 'AP-2026-12', 'STORE-TPE-001', 'PAYROLL', 'SAL-202611-EMP002', '林雅婷 2026/11 薪資撥款入帳', 'EMP-004', 'EMP-004', '2026-12-12 10:05:00', 'POSTED', '2026-12-12 10:06:00');

-- journal_entry_lines (10 rows)
INSERT INTO journal_entry_lines (id, journal_entry_id, account_id, debit_amount, credit_amount, line_description) VALUES ('JEL-0001-1', 'JE-20261206-0001', 'COA-1131', 128.2, 0.0, 'PX Pay 電子支付收款');
INSERT INTO journal_entry_lines (id, journal_entry_id, account_id, debit_amount, credit_amount, line_description) VALUES ('JEL-0001-2', 'JE-20261206-0001', 'COA-4101', 0.0, 128.2, 'POS 門市銷貨淨額');
INSERT INTO journal_entry_lines (id, journal_entry_id, account_id, debit_amount, credit_amount, line_description) VALUES ('JEL-0002-1', 'JE-20261206-0002', 'COA-5120', 140.0, 0.0, '產銷履歷有機高麗菜過期報廢損失');
INSERT INTO journal_entry_lines (id, journal_entry_id, account_id, debit_amount, credit_amount, line_description) VALUES ('JEL-0002-2', 'JE-20261206-0002', 'COA-1140', 0.0, 140.0, '沖減生鮮存貨成本');
INSERT INTO journal_entry_lines (id, journal_entry_id, account_id, debit_amount, credit_amount, line_description) VALUES ('JEL-0003-1', 'JE-20261213-0003', 'COA-1140', 1050.0, 0.0, '阪急麵包驗收合格入庫存貨');
INSERT INTO journal_entry_lines (id, journal_entry_id, account_id, debit_amount, credit_amount, line_description) VALUES ('JEL-0003-2', 'JE-20261213-0003', 'COA-2141', 0.0, 1050.0, '應付全聯阪急烘焙貨款');
INSERT INTO journal_entry_lines (id, journal_entry_id, account_id, debit_amount, credit_amount, line_description) VALUES ('JEL-0004-1', 'JE-20261213-0004', 'COA-6201', 1800.0, 0.0, '門市冷鏈開放櫃濾網清潔費');
INSERT INTO journal_entry_lines (id, journal_entry_id, account_id, debit_amount, credit_amount, line_description) VALUES ('JEL-0004-2', 'JE-20261213-0004', 'COA-1101', 0.0, 1800.0, '零用金支付門市維運費');
INSERT INTO journal_entry_lines (id, journal_entry_id, account_id, debit_amount, credit_amount, line_description) VALUES ('JEL-0005-1', 'JE-20261212-0005', 'COA-6101', 39000.0, 0.0, '認列生鮮部正職薪資費用');
INSERT INTO journal_entry_lines (id, journal_entry_id, account_id, debit_amount, credit_amount, line_description) VALUES ('JEL-0005-2', 'JE-20261212-0005', 'COA-1101', 0.0, 39000.0, '銀行轉帳撥付薪資');

-- sales_payments (4 rows)
INSERT INTO sales_payments (id, order_id, payment_method, transaction_type, amount, payment_status, transaction_reference, paid_at) VALUES ('SPAY-20261206-0001', 'ORD-20261206-0001', 'PX_PAY', 'PAYMENT', 128.2, 'SUCCESS', 'PXPAY-9988776611', '2026-12-13 17:25:12');
INSERT INTO sales_payments (id, order_id, payment_method, transaction_type, amount, payment_status, transaction_reference, paid_at) VALUES ('SPAY-20261206-0002', 'ORD-20261206-0002', 'CREDIT_CARD', 'PAYMENT', 270.0, 'SUCCESS', 'CC-4455667788', '2026-12-13 18:10:48');
INSERT INTO sales_payments (id, order_id, payment_method, transaction_type, amount, payment_status, transaction_reference, paid_at) VALUES ('SPAY-20261213-0003', 'ORD-20261213-0003', 'CASH', 'PAYMENT', 135.2, 'SUCCESS', 'POS-CASH-0031', '2026-12-13 19:15:25');
INSERT INTO sales_payments (id, order_id, payment_method, transaction_type, amount, payment_status, transaction_reference, paid_at) VALUES ('SPAY-20261213-0004', 'ORD-20261213-0004', 'E_PAYMENT', 'PAYMENT', 198.0, 'SUCCESS', 'PXPLUS-772104', '2026-12-13 20:05:16');

-- store_daily_closings (2 rows)
INSERT INTO store_daily_closings (id, store_id, business_date, opening_cash_amount, system_cash_amount, counted_cash_amount, cash_difference, system_card_amount, actual_card_amount, system_e_payment_amount, actual_e_payment_amount, closing_status, closed_by, reviewed_by, closed_at) VALUES ('CLOSE-TPE002-20261213', 'STORE-TPE-002', '2026-12-13', 10000.0, 12450.0, 12400.0, -50.0, 1820.0, 1820.0, 960.0, 960.0, 'PENDING_REVIEW', 'EMP-006', NULL, NULL);
INSERT INTO store_daily_closings (id, store_id, business_date, opening_cash_amount, system_cash_amount, counted_cash_amount, cash_difference, system_card_amount, actual_card_amount, system_e_payment_amount, actual_e_payment_amount, closing_status, closed_by, reviewed_by, closed_at) VALUES ('CLOSE-TPE001-20261206', 'STORE-TPE-001', '2026-12-13', 10000.0, 10000.0, 10000.0, 0.0, 270.0, 270.0, 128.2, 128.2, 'CLOSED', 'EMP-003', 'EMP-001', '2026-12-13 22:20:00');

-- expense_records (3 rows)
INSERT INTO expense_records (id, store_id, submitted_by, expense_date, expense_category, description, amount, payment_method, receipt_number, expense_status, approved_by, paid_at) VALUES ('EXP-20261206-001', 'STORE-TPE-001', 'EMP-001', '2026-12-13', '水電冷鏈維修費', '冷藏開放櫃濾網清潔與溫度校正', 1800.0, 'PETTY_CASH', 'AB-12345678', 'PAID', 'EMP-004', '2026-12-13 15:00:00');
INSERT INTO expense_records (id, store_id, submitted_by, expense_date, expense_category, description, amount, payment_method, receipt_number, expense_status, approved_by, paid_at) VALUES ('EXP-20261213-002', 'STORE-TPE-002', 'EMP-005', '2026-12-13', '生鮮包裝耗材費', '惜食光標籤貼紙與生鮮保鮮膜補充', 950.0, 'PETTY_CASH', 'CD-55221100', 'APPROVED', 'EMP-004', NULL);
INSERT INTO expense_records (id, store_id, submitted_by, expense_date, expense_category, description, amount, payment_method, receipt_number, expense_status, approved_by, paid_at) VALUES ('EXP-20261213-003', NULL, 'EMP-004', '2026-12-13', '總部資訊維運費', 'POS 收銀機熱感紙箱購（跨店分攤）', 4200.0, 'BANK_TRANSFER', 'EF-99881122', 'PENDING', NULL, NULL);

-- accounts_payable (3 rows)
INSERT INTO accounts_payable (id, supplier_id, purchase_order_id, invoice_number, invoice_date, due_date, invoice_amount, payable_status, created_at) VALUES ('AP-20261205-001', 'SUP-001', 'PO-20261203-001', 'CD-87654321', '2026-12-12', '2027-01-12', 5390.0, 'PARTIALLY_PAID', '2026-12-12 14:00:00');
INSERT INTO accounts_payable (id, supplier_id, purchase_order_id, invoice_number, invoice_date, due_date, invoice_amount, payable_status, created_at) VALUES ('AP-20261213-002', 'SUP-002', 'PO-20261211-002', 'GH-11223344', '2026-12-13', '2026-12-28', 1050.0, 'UNPAID', '2026-12-13 08:00:00');
INSERT INTO accounts_payable (id, supplier_id, purchase_order_id, invoice_number, invoice_date, due_date, invoice_amount, payable_status, created_at) VALUES ('AP-20261201-003', 'SUP-003', NULL, 'IJ-44556677', '2026-12-01', '2026-12-31', 2800.0, 'PAID', '2026-12-01 10:00:00');

-- accounts_payable_payments (2 rows)
INSERT INTO accounts_payable_payments (id, payable_id, paid_by, payment_date, payment_method, paid_amount, transaction_reference) VALUES ('APP-20261206-001', 'AP-20261205-001', 'EMP-004', '2026-12-13', 'BANK_TRANSFER', 2000.0, 'WIRE-20261206-0088');
INSERT INTO accounts_payable_payments (id, payable_id, paid_by, payment_date, payment_method, paid_amount, transaction_reference) VALUES ('APP-20261210-002', 'AP-20261201-003', 'EMP-004', '2026-12-10', 'BANK_TRANSFER', 2800.0, 'WIRE-20261210-0102');

-- payroll_payments (1 rows)
INSERT INTO payroll_payments (id, salary_record_id, paid_amount, payment_method, transaction_reference, paid_at) VALUES ('PPAY-20261205-001', 'SAL-202611-EMP002', 39000.0, 'BANK_TRANSFER', 'PAYROLL-20261205-002', '2026-12-12 10:00:00');

SET FOREIGN_KEY_CHECKS = 1;

-- =============================================================================
-- PX Mart ERP Database Schema DDL (POSTGRES)
-- Source: references/schema-catalog.json (v2.0.0)
-- Scope : all (29 tables)
-- NOTE  : store_id / original_store_id / support_store_id / member_id are
--         indexed VARCHAR(64) external references (stores & members master
--         tables are not yet modeled in the 29-table team consensus schema).
-- =============================================================================

-- [HR] employees (員工資訊表)
CREATE TABLE IF NOT EXISTS employees (
    id VARCHAR(64) PRIMARY KEY,
    store_id VARCHAR(64) NOT NULL, -- External ref: stores.id
    name VARCHAR(128) NOT NULL,
    employee_type VARCHAR(32) NOT NULL CHECK (employee_type IN ('FULL_TIME', 'PART_TIME')),
    department VARCHAR(128) NOT NULL,
    phone VARCHAR(128) NOT NULL,
    hire_date DATE NOT NULL,
    employment_status VARCHAR(32) NOT NULL CHECK (employment_status IN ('ACTIVE', 'ON_LEAVE', 'RESIGNED')),
    skills TEXT
);
COMMENT ON TABLE employees IS '員工資訊表';
COMMENT ON COLUMN employees.id IS '員工編號';
COMMENT ON COLUMN employees.store_id IS '所屬門市';
COMMENT ON COLUMN employees.name IS '員工姓名';
COMMENT ON COLUMN employees.employee_type IS '員工類型（正職/PT）';
COMMENT ON COLUMN employees.department IS '所屬部門';
COMMENT ON COLUMN employees.phone IS '聯絡電話';
COMMENT ON COLUMN employees.hire_date IS '到職日期';
COMMENT ON COLUMN employees.employment_status IS '在職狀態';
COMMENT ON COLUMN employees.skills IS '能力資格';
CREATE INDEX idx_employees_store_id ON employees (store_id);

-- [PRODUCTION] products (商品基本資料表)
CREATE TABLE IF NOT EXISTS products (
    id VARCHAR(64) PRIMARY KEY,
    barcode VARCHAR(128) NOT NULL,
    name VARCHAR(128) NOT NULL,
    category VARCHAR(128) NOT NULL,
    unit VARCHAR(128) NOT NULL,
    storage_type VARCHAR(32) NOT NULL CHECK (storage_type IN ('AMBIENT', 'CHILLED', 'FROZEN')),
    shelf_life_days INTEGER NOT NULL,
    selling_price DECIMAL(12,2) NOT NULL,
    is_active BOOLEAN NOT NULL
);
COMMENT ON TABLE products IS '商品基本資料表';
COMMENT ON COLUMN products.id IS '商品編號';
COMMENT ON COLUMN products.barcode IS '商品條碼';
COMMENT ON COLUMN products.name IS '商品名稱';
COMMENT ON COLUMN products.category IS '商品類別';
COMMENT ON COLUMN products.unit IS '計量單位';
COMMENT ON COLUMN products.storage_type IS '保存方式（常溫／冷藏／冷凍）';
COMMENT ON COLUMN products.shelf_life_days IS '保存天數';
COMMENT ON COLUMN products.selling_price IS '商品售價';
COMMENT ON COLUMN products.is_active IS '是否販售';

-- [PRODUCTION] suppliers (供應商資料表)
CREATE TABLE IF NOT EXISTS suppliers (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(128) NOT NULL,
    tax_id VARCHAR(64) NOT NULL,
    contact_name VARCHAR(128) NOT NULL,
    phone VARCHAR(128) NOT NULL,
    address TEXT NOT NULL,
    payment_terms DECIMAL(12,2) NOT NULL,
    supplier_status VARCHAR(32) NOT NULL CHECK (supplier_status IN ('ACTIVE', 'SUSPENDED', 'TERMINATED'))
);
COMMENT ON TABLE suppliers IS '供應商資料表';
COMMENT ON COLUMN suppliers.id IS '供應商編號';
COMMENT ON COLUMN suppliers.name IS '供應商名稱';
COMMENT ON COLUMN suppliers.tax_id IS '統一編號';
COMMENT ON COLUMN suppliers.contact_name IS '聯絡人';
COMMENT ON COLUMN suppliers.phone IS '聯絡電話';
COMMENT ON COLUMN suppliers.address IS '供應商地址';
COMMENT ON COLUMN suppliers.payment_terms IS '付款條件';
COMMENT ON COLUMN suppliers.supplier_status IS '合作狀態';

-- [PRODUCTION] product_batches (商品批號資料表)
CREATE TABLE IF NOT EXISTS product_batches (
    id VARCHAR(64) PRIMARY KEY,
    product_id VARCHAR(64) NOT NULL,
    supplier_id VARCHAR(64) NOT NULL,
    batch_number VARCHAR(128) NOT NULL,
    manufacture_date DATE,
    expiry_date DATE,
    unit_cost DECIMAL(12,2) NOT NULL,
    CONSTRAINT fk_product_batches_product_id FOREIGN KEY (product_id) REFERENCES products(id),
    CONSTRAINT fk_product_batches_supplier_id FOREIGN KEY (supplier_id) REFERENCES suppliers(id)
);
COMMENT ON TABLE product_batches IS '商品批號資料表';
COMMENT ON COLUMN product_batches.id IS '批號';
COMMENT ON COLUMN product_batches.product_id IS '商品編號';
COMMENT ON COLUMN product_batches.supplier_id IS '供應商編號';
COMMENT ON COLUMN product_batches.batch_number IS '供應商批次號碼';
COMMENT ON COLUMN product_batches.manufacture_date IS '製造日期';
COMMENT ON COLUMN product_batches.expiry_date IS '有效期限';
COMMENT ON COLUMN product_batches.unit_cost IS '批次單位成本';
CREATE INDEX idx_product_batches_product_id ON product_batches (product_id);
CREATE INDEX idx_product_batches_supplier_id ON product_batches (supplier_id);

-- [MARKETING] promotions (促銷活動表)
CREATE TABLE IF NOT EXISTS promotions (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(128) NOT NULL,
    promo_type VARCHAR(32) NOT NULL CHECK (promo_type IN ('DISCOUNT_RATE', 'BOGO', 'POINTS_MULTIPLIER')),
    discount_value DECIMAL(6,4) NOT NULL,
    target_condition TEXT,
    start_date TIMESTAMP NOT NULL,
    end_date TIMESTAMP NOT NULL,
    is_active BOOLEAN NOT NULL
);
COMMENT ON TABLE promotions IS '促銷活動表';
COMMENT ON COLUMN promotions.id IS '活動編號';
COMMENT ON COLUMN promotions.name IS '活動名稱';
COMMENT ON COLUMN promotions.promo_type IS '促銷類型';
COMMENT ON COLUMN promotions.discount_value IS '折扣數值';
COMMENT ON COLUMN promotions.target_condition IS '觸發條件';
COMMENT ON COLUMN promotions.start_date IS '活動開始時間';
COMMENT ON COLUMN promotions.end_date IS '活動結束時間';
COMMENT ON COLUMN promotions.is_active IS '是否啟用';

-- [MARKETING] sales_orders (銷售訂單主表)
CREATE TABLE IF NOT EXISTS sales_orders (
    id VARCHAR(64) PRIMARY KEY,
    store_id VARCHAR(64) NOT NULL, -- External ref: stores.id
    channel VARCHAR(32) NOT NULL CHECK (channel IN ('POS_STORE', 'PX_GO_DELIVERY')),
    member_id VARCHAR(64), -- External ref: members.id
    subtotal_amount DECIMAL(12,2) NOT NULL,
    discount_amount DECIMAL(12,2) NOT NULL,
    final_amount DECIMAL(12,2) NOT NULL,
    earned_points INTEGER NOT NULL,
    created_at TIMESTAMP NOT NULL
);
COMMENT ON TABLE sales_orders IS '銷售訂單主表';
COMMENT ON COLUMN sales_orders.id IS '訂單編號';
COMMENT ON COLUMN sales_orders.store_id IS '門市編號';
COMMENT ON COLUMN sales_orders.channel IS '銷售通路';
COMMENT ON COLUMN sales_orders.member_id IS '會員編號';
COMMENT ON COLUMN sales_orders.subtotal_amount IS '原價小計';
COMMENT ON COLUMN sales_orders.discount_amount IS '促銷折讓金額';
COMMENT ON COLUMN sales_orders.final_amount IS '實收總金額';
COMMENT ON COLUMN sales_orders.earned_points IS '本單贈送福利點數';
COMMENT ON COLUMN sales_orders.created_at IS '結帳時間';
CREATE INDEX idx_sales_orders_store_id ON sales_orders (store_id);
CREATE INDEX idx_sales_orders_member_id ON sales_orders (member_id);

-- [MARKETING] sales_order_items (銷售訂單明細表)
CREATE TABLE IF NOT EXISTS sales_order_items (
    id VARCHAR(64) PRIMARY KEY,
    order_id VARCHAR(64) NOT NULL,
    product_id VARCHAR(64) NOT NULL,
    batch_id VARCHAR(64) NOT NULL,
    quantity INTEGER NOT NULL,
    unit_price DECIMAL(12,2) NOT NULL,
    applied_promo_id VARCHAR(64),
    CONSTRAINT fk_sales_order_items_order_id FOREIGN KEY (order_id) REFERENCES sales_orders(id),
    CONSTRAINT fk_sales_order_items_product_id FOREIGN KEY (product_id) REFERENCES products(id),
    CONSTRAINT fk_sales_order_items_batch_id FOREIGN KEY (batch_id) REFERENCES product_batches(id),
    CONSTRAINT fk_sales_order_items_applied_promo_id FOREIGN KEY (applied_promo_id) REFERENCES promotions(id)
);
COMMENT ON TABLE sales_order_items IS '銷售訂單明細表';
COMMENT ON COLUMN sales_order_items.id IS '明細編號';
COMMENT ON COLUMN sales_order_items.order_id IS '訂單編號';
COMMENT ON COLUMN sales_order_items.product_id IS '商品編號';
COMMENT ON COLUMN sales_order_items.batch_id IS '批號';
COMMENT ON COLUMN sales_order_items.quantity IS '購買數量';
COMMENT ON COLUMN sales_order_items.unit_price IS '成交單價';
COMMENT ON COLUMN sales_order_items.applied_promo_id IS '套用促銷活動編號';
CREATE INDEX idx_sales_order_items_order_id ON sales_order_items (order_id);
CREATE INDEX idx_sales_order_items_product_id ON sales_order_items (product_id);
CREATE INDEX idx_sales_order_items_batch_id ON sales_order_items (batch_id);
CREATE INDEX idx_sales_order_items_applied_promo_id ON sales_order_items (applied_promo_id);

-- [MARKETING] scrap_records (商品報廢單)
CREATE TABLE IF NOT EXISTS scrap_records (
    id VARCHAR(64) PRIMARY KEY,
    store_id VARCHAR(64) NOT NULL, -- External ref: stores.id
    product_id VARCHAR(64) NOT NULL,
    batch_id VARCHAR(64) NOT NULL,
    scrap_qty INTEGER NOT NULL,
    cost_loss DECIMAL(12,2) NOT NULL,
    reason TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL,
    CONSTRAINT fk_scrap_records_product_id FOREIGN KEY (product_id) REFERENCES products(id),
    CONSTRAINT fk_scrap_records_batch_id FOREIGN KEY (batch_id) REFERENCES product_batches(id)
);
COMMENT ON TABLE scrap_records IS '商品報廢單';
COMMENT ON COLUMN scrap_records.id IS '報廢單號';
COMMENT ON COLUMN scrap_records.store_id IS '門市編號';
COMMENT ON COLUMN scrap_records.product_id IS '商品編號';
COMMENT ON COLUMN scrap_records.batch_id IS '批號';
COMMENT ON COLUMN scrap_records.scrap_qty IS '報廢數量';
COMMENT ON COLUMN scrap_records.cost_loss IS '報廢成本損失';
COMMENT ON COLUMN scrap_records.reason IS '報廢原因';
COMMENT ON COLUMN scrap_records.created_at IS '報廢時間';
CREATE INDEX idx_scrap_records_store_id ON scrap_records (store_id);
CREATE INDEX idx_scrap_records_product_id ON scrap_records (product_id);
CREATE INDEX idx_scrap_records_batch_id ON scrap_records (batch_id);

-- [HR] work_schedules (員工排班表)
CREATE TABLE IF NOT EXISTS work_schedules (
    id VARCHAR(64) PRIMARY KEY,
    employee_id VARCHAR(64) NOT NULL,
    store_id VARCHAR(64) NOT NULL, -- External ref: stores.id
    work_date DATE NOT NULL,
    shift_type VARCHAR(32) NOT NULL CHECK (shift_type IN ('MORNING', 'EVENING')),
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    department VARCHAR(128) NOT NULL,
    CONSTRAINT fk_work_schedules_employee_id FOREIGN KEY (employee_id) REFERENCES employees(id)
);
COMMENT ON TABLE work_schedules IS '員工排班表';
COMMENT ON COLUMN work_schedules.id IS '排班編號';
COMMENT ON COLUMN work_schedules.employee_id IS '員工編號';
COMMENT ON COLUMN work_schedules.store_id IS '當日排班門市';
COMMENT ON COLUMN work_schedules.work_date IS '排班日期';
COMMENT ON COLUMN work_schedules.shift_type IS '班別（早班／晚班）';
COMMENT ON COLUMN work_schedules.start_time IS '預計上班時間';
COMMENT ON COLUMN work_schedules.end_time IS '預計下班時間';
COMMENT ON COLUMN work_schedules.department IS '排班部門';
CREATE INDEX idx_work_schedules_employee_id ON work_schedules (employee_id);
CREATE INDEX idx_work_schedules_store_id ON work_schedules (store_id);

-- [HR] attendance_records (出勤紀錄表)
CREATE TABLE IF NOT EXISTS attendance_records (
    id VARCHAR(64) PRIMARY KEY,
    employee_id VARCHAR(64) NOT NULL,
    schedule_id VARCHAR(64) NOT NULL,
    clock_in TIMESTAMP,
    clock_out TIMESTAMP,
    actual_work_hours DECIMAL(6,2) NOT NULL,
    overtime_hours DECIMAL(6,2) NOT NULL,
    attendance_status VARCHAR(32) NOT NULL CHECK (attendance_status IN ('NORMAL', 'LATE', 'EARLY_LEAVE', 'ABSENT', 'LEAVE')),
    CONSTRAINT fk_attendance_records_employee_id FOREIGN KEY (employee_id) REFERENCES employees(id),
    CONSTRAINT fk_attendance_records_schedule_id FOREIGN KEY (schedule_id) REFERENCES work_schedules(id)
);
COMMENT ON TABLE attendance_records IS '出勤紀錄表';
COMMENT ON COLUMN attendance_records.id IS '出勤編號';
COMMENT ON COLUMN attendance_records.employee_id IS '員工編號';
COMMENT ON COLUMN attendance_records.schedule_id IS '排班編號';
COMMENT ON COLUMN attendance_records.clock_in IS '實際上班時間';
COMMENT ON COLUMN attendance_records.clock_out IS '實際下班時間';
COMMENT ON COLUMN attendance_records.actual_work_hours IS '實際工作時數';
COMMENT ON COLUMN attendance_records.overtime_hours IS '加班時數';
COMMENT ON COLUMN attendance_records.attendance_status IS '出勤狀態';
CREATE INDEX idx_attendance_records_employee_id ON attendance_records (employee_id);
CREATE INDEX idx_attendance_records_schedule_id ON attendance_records (schedule_id);

-- [HR] support_records (支援紀錄表)
CREATE TABLE IF NOT EXISTS support_records (
    id VARCHAR(64) PRIMARY KEY,
    employee_id VARCHAR(64) NOT NULL,
    original_store_id VARCHAR(64) NOT NULL, -- External ref: stores.id
    support_store_id VARCHAR(64) NOT NULL, -- External ref: stores.id
    original_department VARCHAR(128) NOT NULL,
    support_department VARCHAR(128) NOT NULL,
    support_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    support_hours DECIMAL(6,2) NOT NULL,
    support_status VARCHAR(32) NOT NULL CHECK (support_status IN ('PENDING', 'APPROVED', 'COMPLETED', 'CANCELLED')),
    CONSTRAINT fk_support_records_employee_id FOREIGN KEY (employee_id) REFERENCES employees(id)
);
COMMENT ON TABLE support_records IS '支援紀錄表';
COMMENT ON COLUMN support_records.id IS '支援編號';
COMMENT ON COLUMN support_records.employee_id IS '支援員工編號';
COMMENT ON COLUMN support_records.original_store_id IS '原門市';
COMMENT ON COLUMN support_records.support_store_id IS '支援門市';
COMMENT ON COLUMN support_records.original_department IS '原部門';
COMMENT ON COLUMN support_records.support_department IS '支援部門';
COMMENT ON COLUMN support_records.support_date IS '支援日期';
COMMENT ON COLUMN support_records.start_time IS '支援開始時間';
COMMENT ON COLUMN support_records.end_time IS '支援結束時間';
COMMENT ON COLUMN support_records.support_hours IS '支援時數';
COMMENT ON COLUMN support_records.support_status IS '支援狀態';
CREATE INDEX idx_support_records_employee_id ON support_records (employee_id);
CREATE INDEX idx_support_records_original_store_id ON support_records (original_store_id);
CREATE INDEX idx_support_records_support_store_id ON support_records (support_store_id);

-- [HR] salary_records (薪資紀錄表)
CREATE TABLE IF NOT EXISTS salary_records (
    id VARCHAR(64) PRIMARY KEY,
    employee_id VARCHAR(64) NOT NULL,
    store_id VARCHAR(64) NOT NULL, -- External ref: stores.id
    salary_year INTEGER NOT NULL,
    salary_month INTEGER NOT NULL,
    base_salary DECIMAL(12,2),
    hourly_rate DECIMAL(12,2),
    total_work_hours DECIMAL(6,2) NOT NULL,
    overtime_hours DECIMAL(6,2) NOT NULL,
    overtime_pay DECIMAL(12,2) NOT NULL,
    attendance_bonus DECIMAL(12,2) NOT NULL,
    other_allowance DECIMAL(12,2) NOT NULL,
    total_deduction DECIMAL(12,2) NOT NULL,
    net_salary DECIMAL(12,2) NOT NULL,
    payment_status VARCHAR(32) NOT NULL CHECK (payment_status IN ('DRAFT', 'CONFIRMED', 'PAID')),
    CONSTRAINT fk_salary_records_employee_id FOREIGN KEY (employee_id) REFERENCES employees(id)
);
COMMENT ON TABLE salary_records IS '薪資紀錄表';
COMMENT ON COLUMN salary_records.id IS '薪資編號';
COMMENT ON COLUMN salary_records.employee_id IS '員工編號';
COMMENT ON COLUMN salary_records.store_id IS '薪資歸屬門市';
COMMENT ON COLUMN salary_records.salary_year IS '薪資年度';
COMMENT ON COLUMN salary_records.salary_month IS '薪資月份';
COMMENT ON COLUMN salary_records.base_salary IS '正職底薪';
COMMENT ON COLUMN salary_records.hourly_rate IS 'PT 時薪';
COMMENT ON COLUMN salary_records.total_work_hours IS '實際計薪工時';
COMMENT ON COLUMN salary_records.overtime_hours IS '加班時數';
COMMENT ON COLUMN salary_records.overtime_pay IS '加班費';
COMMENT ON COLUMN salary_records.attendance_bonus IS '全勤獎金';
COMMENT ON COLUMN salary_records.other_allowance IS '其他津貼';
COMMENT ON COLUMN salary_records.total_deduction IS '扣款';
COMMENT ON COLUMN salary_records.net_salary IS '實際應發薪資';
COMMENT ON COLUMN salary_records.payment_status IS '薪資狀態';
CREATE INDEX idx_salary_records_employee_id ON salary_records (employee_id);
CREATE INDEX idx_salary_records_store_id ON salary_records (store_id);

-- [PRODUCTION] purchase_orders (採購訂單主表)
CREATE TABLE IF NOT EXISTS purchase_orders (
    id VARCHAR(64) PRIMARY KEY,
    supplier_id VARCHAR(64) NOT NULL,
    store_id VARCHAR(64) NOT NULL, -- External ref: stores.id
    employee_id VARCHAR(64) NOT NULL,
    order_date DATE NOT NULL,
    expected_delivery_date DATE NOT NULL,
    total_amount DECIMAL(12,2) NOT NULL,
    order_status VARCHAR(32) NOT NULL CHECK (order_status IN ('DRAFT', 'SUBMITTED', 'APPROVED', 'PARTIALLY_RECEIVED', 'RECEIVED', 'CANCELLED')),
    CONSTRAINT fk_purchase_orders_supplier_id FOREIGN KEY (supplier_id) REFERENCES suppliers(id),
    CONSTRAINT fk_purchase_orders_employee_id FOREIGN KEY (employee_id) REFERENCES employees(id)
);
COMMENT ON TABLE purchase_orders IS '採購訂單主表';
COMMENT ON COLUMN purchase_orders.id IS '採購單號';
COMMENT ON COLUMN purchase_orders.supplier_id IS '供應商編號';
COMMENT ON COLUMN purchase_orders.store_id IS '收貨門市編號';
COMMENT ON COLUMN purchase_orders.employee_id IS '採購經辦員工編號';
COMMENT ON COLUMN purchase_orders.order_date IS '訂購日期';
COMMENT ON COLUMN purchase_orders.expected_delivery_date IS '預計到貨日期';
COMMENT ON COLUMN purchase_orders.total_amount IS '採購總金額';
COMMENT ON COLUMN purchase_orders.order_status IS '採購狀態';
CREATE INDEX idx_purchase_orders_supplier_id ON purchase_orders (supplier_id);
CREATE INDEX idx_purchase_orders_store_id ON purchase_orders (store_id);
CREATE INDEX idx_purchase_orders_employee_id ON purchase_orders (employee_id);

-- [PRODUCTION] purchase_order_items (採購訂單明細表)
CREATE TABLE IF NOT EXISTS purchase_order_items (
    id VARCHAR(64) PRIMARY KEY,
    purchase_order_id VARCHAR(64) NOT NULL,
    product_id VARCHAR(64) NOT NULL,
    ordered_qty INTEGER NOT NULL,
    unit_cost DECIMAL(12,2) NOT NULL,
    subtotal_amount DECIMAL(12,2) NOT NULL,
    CONSTRAINT fk_purchase_order_items_purchase_order_id FOREIGN KEY (purchase_order_id) REFERENCES purchase_orders(id),
    CONSTRAINT fk_purchase_order_items_product_id FOREIGN KEY (product_id) REFERENCES products(id)
);
COMMENT ON TABLE purchase_order_items IS '採購訂單明細表';
COMMENT ON COLUMN purchase_order_items.id IS '採購明細編號';
COMMENT ON COLUMN purchase_order_items.purchase_order_id IS '採購單號';
COMMENT ON COLUMN purchase_order_items.product_id IS '商品編號';
COMMENT ON COLUMN purchase_order_items.ordered_qty IS '訂購數量';
COMMENT ON COLUMN purchase_order_items.unit_cost IS '採購單價';
COMMENT ON COLUMN purchase_order_items.subtotal_amount IS '明細小計';
CREATE INDEX idx_purchase_order_items_purchase_order_id ON purchase_order_items (purchase_order_id);
CREATE INDEX idx_purchase_order_items_product_id ON purchase_order_items (product_id);

-- [PRODUCTION] receiving_records (進貨驗收紀錄表)
CREATE TABLE IF NOT EXISTS receiving_records (
    id VARCHAR(64) PRIMARY KEY,
    purchase_order_item_id VARCHAR(64) NOT NULL,
    batch_id VARCHAR(64) NOT NULL,
    employee_id VARCHAR(64) NOT NULL,
    received_at TIMESTAMP NOT NULL,
    received_qty INTEGER NOT NULL,
    accepted_qty INTEGER NOT NULL,
    rejected_qty INTEGER NOT NULL,
    inspection_status VARCHAR(32) NOT NULL CHECK (inspection_status IN ('PASSED', 'PARTIAL_PASS', 'REJECTED')),
    rejection_reason TEXT,
    CONSTRAINT fk_receiving_records_purchase_order_item_id FOREIGN KEY (purchase_order_item_id) REFERENCES purchase_order_items(id),
    CONSTRAINT fk_receiving_records_batch_id FOREIGN KEY (batch_id) REFERENCES product_batches(id),
    CONSTRAINT fk_receiving_records_employee_id FOREIGN KEY (employee_id) REFERENCES employees(id)
);
COMMENT ON TABLE receiving_records IS '進貨驗收紀錄表';
COMMENT ON COLUMN receiving_records.id IS '驗收紀錄編號';
COMMENT ON COLUMN receiving_records.purchase_order_item_id IS '採購明細編號';
COMMENT ON COLUMN receiving_records.batch_id IS '批號';
COMMENT ON COLUMN receiving_records.employee_id IS '驗收員工編號';
COMMENT ON COLUMN receiving_records.received_at IS '實際到貨時間';
COMMENT ON COLUMN receiving_records.received_qty IS '到貨數量';
COMMENT ON COLUMN receiving_records.accepted_qty IS '驗收合格數量';
COMMENT ON COLUMN receiving_records.rejected_qty IS '驗收不合格數量';
COMMENT ON COLUMN receiving_records.inspection_status IS '驗收狀態';
COMMENT ON COLUMN receiving_records.rejection_reason IS '不合格原因';
CREATE INDEX idx_receiving_records_purchase_order_item_id ON receiving_records (purchase_order_item_id);
CREATE INDEX idx_receiving_records_batch_id ON receiving_records (batch_id);
CREATE INDEX idx_receiving_records_employee_id ON receiving_records (employee_id);

-- [PRODUCTION] inventory (門市庫存資料表)
CREATE TABLE IF NOT EXISTS inventory (
    id VARCHAR(64) PRIMARY KEY,
    store_id VARCHAR(64) NOT NULL, -- External ref: stores.id
    batch_id VARCHAR(64) NOT NULL,
    storage_location VARCHAR(32) NOT NULL CHECK (storage_location IN ('WAREHOUSE', 'SALES_FLOOR')),
    quantity INTEGER NOT NULL,
    updated_at TIMESTAMP NOT NULL,
    CONSTRAINT fk_inventory_batch_id FOREIGN KEY (batch_id) REFERENCES product_batches(id)
);
COMMENT ON TABLE inventory IS '門市庫存資料表';
COMMENT ON COLUMN inventory.id IS '庫存編號';
COMMENT ON COLUMN inventory.store_id IS '門市編號';
COMMENT ON COLUMN inventory.batch_id IS '批號';
COMMENT ON COLUMN inventory.storage_location IS '存放位置（倉庫／賣場）';
COMMENT ON COLUMN inventory.quantity IS '現有庫存數量';
COMMENT ON COLUMN inventory.updated_at IS '最後更新時間';
CREATE INDEX idx_inventory_store_id ON inventory (store_id);
CREATE INDEX idx_inventory_batch_id ON inventory (batch_id);

-- [PRODUCTION] replenishment_records (門市補貨紀錄表)
CREATE TABLE IF NOT EXISTS replenishment_records (
    id VARCHAR(64) PRIMARY KEY,
    store_id VARCHAR(64) NOT NULL, -- External ref: stores.id
    batch_id VARCHAR(64) NOT NULL,
    employee_id VARCHAR(64) NOT NULL,
    source_location VARCHAR(32) NOT NULL CHECK (source_location IN ('WAREHOUSE', 'SALES_FLOOR')),
    destination_location VARCHAR(32) NOT NULL CHECK (destination_location IN ('SALES_FLOOR', 'WAREHOUSE')),
    replenishment_qty INTEGER NOT NULL,
    replenished_at TIMESTAMP NOT NULL,
    CONSTRAINT fk_replenishment_records_batch_id FOREIGN KEY (batch_id) REFERENCES product_batches(id),
    CONSTRAINT fk_replenishment_records_employee_id FOREIGN KEY (employee_id) REFERENCES employees(id)
);
COMMENT ON TABLE replenishment_records IS '門市補貨紀錄表';
COMMENT ON COLUMN replenishment_records.id IS '補貨紀錄編號';
COMMENT ON COLUMN replenishment_records.store_id IS '門市編號';
COMMENT ON COLUMN replenishment_records.batch_id IS '批號';
COMMENT ON COLUMN replenishment_records.employee_id IS '補貨員工編號';
COMMENT ON COLUMN replenishment_records.source_location IS '來源位置（倉庫）';
COMMENT ON COLUMN replenishment_records.destination_location IS '補貨位置（賣場）';
COMMENT ON COLUMN replenishment_records.replenishment_qty IS '補貨數量';
COMMENT ON COLUMN replenishment_records.replenished_at IS '補貨時間';
CREATE INDEX idx_replenishment_records_store_id ON replenishment_records (store_id);
CREATE INDEX idx_replenishment_records_batch_id ON replenishment_records (batch_id);
CREATE INDEX idx_replenishment_records_employee_id ON replenishment_records (employee_id);

-- [PRODUCTION] stock_counts (庫存盤點主表)
CREATE TABLE IF NOT EXISTS stock_counts (
    id VARCHAR(64) PRIMARY KEY,
    store_id VARCHAR(64) NOT NULL, -- External ref: stores.id
    employee_id VARCHAR(64) NOT NULL,
    count_date DATE NOT NULL,
    count_status VARCHAR(32) NOT NULL CHECK (count_status IN ('IN_PROGRESS', 'PENDING_APPROVAL', 'APPROVED', 'CANCELLED')),
    approved_by VARCHAR(64),
    approved_at TIMESTAMP,
    CONSTRAINT fk_stock_counts_employee_id FOREIGN KEY (employee_id) REFERENCES employees(id),
    CONSTRAINT fk_stock_counts_approved_by FOREIGN KEY (approved_by) REFERENCES employees(id)
);
COMMENT ON TABLE stock_counts IS '庫存盤點主表';
COMMENT ON COLUMN stock_counts.id IS '盤點單號';
COMMENT ON COLUMN stock_counts.store_id IS '門市編號';
COMMENT ON COLUMN stock_counts.employee_id IS '盤點負責員工編號';
COMMENT ON COLUMN stock_counts.count_date IS '盤點日期';
COMMENT ON COLUMN stock_counts.count_status IS '盤點狀態';
COMMENT ON COLUMN stock_counts.approved_by IS '覆核員工編號';
COMMENT ON COLUMN stock_counts.approved_at IS '覆核時間';
CREATE INDEX idx_stock_counts_store_id ON stock_counts (store_id);
CREATE INDEX idx_stock_counts_employee_id ON stock_counts (employee_id);
CREATE INDEX idx_stock_counts_approved_by ON stock_counts (approved_by);

-- [PRODUCTION] stock_count_items (庫存盤點明細表)
CREATE TABLE IF NOT EXISTS stock_count_items (
    id VARCHAR(64) PRIMARY KEY,
    stock_count_id VARCHAR(64) NOT NULL,
    inventory_id VARCHAR(64) NOT NULL,
    book_qty INTEGER NOT NULL,
    actual_qty INTEGER NOT NULL,
    difference_qty INTEGER NOT NULL,
    difference_reason DECIMAL(12,2),
    CONSTRAINT fk_stock_count_items_stock_count_id FOREIGN KEY (stock_count_id) REFERENCES stock_counts(id),
    CONSTRAINT fk_stock_count_items_inventory_id FOREIGN KEY (inventory_id) REFERENCES inventory(id)
);
COMMENT ON TABLE stock_count_items IS '庫存盤點明細表';
COMMENT ON COLUMN stock_count_items.id IS '盤點明細編號';
COMMENT ON COLUMN stock_count_items.stock_count_id IS '盤點單號';
COMMENT ON COLUMN stock_count_items.inventory_id IS '庫存編號';
COMMENT ON COLUMN stock_count_items.book_qty IS '帳面庫存數量';
COMMENT ON COLUMN stock_count_items.actual_qty IS '實際盤點數量';
COMMENT ON COLUMN stock_count_items.difference_qty IS '盤盈虧數量（實際減帳面）';
COMMENT ON COLUMN stock_count_items.difference_reason IS '盤盈虧原因';
CREATE INDEX idx_stock_count_items_stock_count_id ON stock_count_items (stock_count_id);
CREATE INDEX idx_stock_count_items_inventory_id ON stock_count_items (inventory_id);

-- [FINANCE] chart_of_accounts (會計科目表)
CREATE TABLE IF NOT EXISTS chart_of_accounts (
    id VARCHAR(64) PRIMARY KEY,
    account_code VARCHAR(128) NOT NULL,
    account_name VARCHAR(128) NOT NULL,
    account_type VARCHAR(32) NOT NULL CHECK (account_type IN ('ASSET', 'LIABILITY', 'EQUITY', 'REVENUE', 'EXPENSE')),
    parent_account_id VARCHAR(64),
    normal_balance VARCHAR(32) NOT NULL CHECK (normal_balance IN ('DEBIT', 'CREDIT')),
    is_active BOOLEAN NOT NULL,
    CONSTRAINT fk_chart_of_accounts_parent_account_id FOREIGN KEY (parent_account_id) REFERENCES chart_of_accounts(id)
);
COMMENT ON TABLE chart_of_accounts IS '會計科目表';
COMMENT ON COLUMN chart_of_accounts.id IS '科目編號';
COMMENT ON COLUMN chart_of_accounts.account_code IS '科目代碼';
COMMENT ON COLUMN chart_of_accounts.account_name IS '科目名稱';
COMMENT ON COLUMN chart_of_accounts.account_type IS '科目類型（資產／負債／權益／收入／費用）';
COMMENT ON COLUMN chart_of_accounts.parent_account_id IS '上層科目編號';
COMMENT ON COLUMN chart_of_accounts.normal_balance IS '正常餘額方向（借方／貸方）';
COMMENT ON COLUMN chart_of_accounts.is_active IS '是否啟用';
CREATE INDEX idx_chart_of_accounts_parent_account_id ON chart_of_accounts (parent_account_id);

-- [FINANCE] accounting_periods (會計期間表)
CREATE TABLE IF NOT EXISTS accounting_periods (
    id VARCHAR(64) PRIMARY KEY,
    period_year INTEGER NOT NULL,
    period_month INTEGER NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    period_status VARCHAR(32) NOT NULL CHECK (period_status IN ('OPEN', 'CLOSED')),
    closed_by VARCHAR(64),
    closed_at TIMESTAMP,
    CONSTRAINT fk_accounting_periods_closed_by FOREIGN KEY (closed_by) REFERENCES employees(id)
);
COMMENT ON TABLE accounting_periods IS '會計期間表';
COMMENT ON COLUMN accounting_periods.id IS '會計期間編號';
COMMENT ON COLUMN accounting_periods.period_year IS '會計年度';
COMMENT ON COLUMN accounting_periods.period_month IS '會計月份';
COMMENT ON COLUMN accounting_periods.start_date IS '期間開始日期';
COMMENT ON COLUMN accounting_periods.end_date IS '期間結束日期';
COMMENT ON COLUMN accounting_periods.period_status IS '期間狀態（未關帳／已關帳）';
COMMENT ON COLUMN accounting_periods.closed_by IS '關帳員工編號';
COMMENT ON COLUMN accounting_periods.closed_at IS '關帳時間';
CREATE INDEX idx_accounting_periods_closed_by ON accounting_periods (closed_by);

-- [FINANCE] journal_entries (會計傳票主表)
CREATE TABLE IF NOT EXISTS journal_entries (
    id VARCHAR(64) PRIMARY KEY,
    voucher_no VARCHAR(128) NOT NULL,
    voucher_date DATE NOT NULL,
    accounting_period_id VARCHAR(64) NOT NULL,
    store_id VARCHAR(64), -- External ref: stores.id
    source_type VARCHAR(32) NOT NULL CHECK (source_type IN ('SALES', 'SCRAP', 'PURCHASE', 'PAYROLL', 'EXPENSE', 'DAILY_CLOSING', 'STOCK_COUNT', 'MANUAL')),
    source_id VARCHAR(64),
    description TEXT NOT NULL,
    created_by VARCHAR(64) NOT NULL,
    approved_by VARCHAR(64),
    approved_at TIMESTAMP,
    posting_status VARCHAR(32) NOT NULL CHECK (posting_status IN ('DRAFT', 'APPROVED', 'POSTED', 'VOID')),
    posted_at TIMESTAMP,
    CONSTRAINT fk_journal_entries_accounting_period_id FOREIGN KEY (accounting_period_id) REFERENCES accounting_periods(id),
    CONSTRAINT fk_journal_entries_created_by FOREIGN KEY (created_by) REFERENCES employees(id),
    CONSTRAINT fk_journal_entries_approved_by FOREIGN KEY (approved_by) REFERENCES employees(id)
);
COMMENT ON TABLE journal_entries IS '會計傳票主表';
COMMENT ON COLUMN journal_entries.id IS '傳票編號';
COMMENT ON COLUMN journal_entries.voucher_no IS '傳票號碼';
COMMENT ON COLUMN journal_entries.voucher_date IS '傳票日期';
COMMENT ON COLUMN journal_entries.accounting_period_id IS '會計期間編號';
COMMENT ON COLUMN journal_entries.store_id IS '所屬門市編號（可空，代表總公司）';
COMMENT ON COLUMN journal_entries.source_type IS '來源資料類型（銷售／採購／薪資／費用等）';
COMMENT ON COLUMN journal_entries.source_id IS '來源資料編號';
COMMENT ON COLUMN journal_entries.description IS '傳票摘要';
COMMENT ON COLUMN journal_entries.created_by IS '建立員工編號';
COMMENT ON COLUMN journal_entries.approved_by IS '覆核員工編號';
COMMENT ON COLUMN journal_entries.approved_at IS '覆核時間';
COMMENT ON COLUMN journal_entries.posting_status IS '過帳狀態（草稿／已覆核／已過帳／作廢）';
COMMENT ON COLUMN journal_entries.posted_at IS '過帳時間';
CREATE INDEX idx_journal_entries_accounting_period_id ON journal_entries (accounting_period_id);
CREATE INDEX idx_journal_entries_store_id ON journal_entries (store_id);
CREATE INDEX idx_journal_entries_created_by ON journal_entries (created_by);
CREATE INDEX idx_journal_entries_approved_by ON journal_entries (approved_by);

-- [FINANCE] journal_entry_lines (會計分錄明細表)
CREATE TABLE IF NOT EXISTS journal_entry_lines (
    id VARCHAR(64) PRIMARY KEY,
    journal_entry_id VARCHAR(64) NOT NULL,
    account_id VARCHAR(64) NOT NULL,
    debit_amount DECIMAL(12,2) NOT NULL,
    credit_amount DECIMAL(12,2) NOT NULL,
    line_description TEXT NOT NULL,
    CONSTRAINT fk_journal_entry_lines_journal_entry_id FOREIGN KEY (journal_entry_id) REFERENCES journal_entries(id),
    CONSTRAINT fk_journal_entry_lines_account_id FOREIGN KEY (account_id) REFERENCES chart_of_accounts(id)
);
COMMENT ON TABLE journal_entry_lines IS '會計分錄明細表';
COMMENT ON COLUMN journal_entry_lines.id IS '分錄明細編號';
COMMENT ON COLUMN journal_entry_lines.journal_entry_id IS '傳票編號';
COMMENT ON COLUMN journal_entry_lines.account_id IS '會計科目編號';
COMMENT ON COLUMN journal_entry_lines.debit_amount IS '借方金額';
COMMENT ON COLUMN journal_entry_lines.credit_amount IS '貸方金額';
COMMENT ON COLUMN journal_entry_lines.line_description IS '分錄說明';
CREATE INDEX idx_journal_entry_lines_journal_entry_id ON journal_entry_lines (journal_entry_id);
CREATE INDEX idx_journal_entry_lines_account_id ON journal_entry_lines (account_id);

-- [FINANCE] sales_payments (銷售收款紀錄表)
CREATE TABLE IF NOT EXISTS sales_payments (
    id VARCHAR(64) PRIMARY KEY,
    order_id VARCHAR(64) NOT NULL,
    payment_method VARCHAR(32) NOT NULL CHECK (payment_method IN ('CASH', 'CREDIT_CARD', 'PX_PAY', 'E_PAYMENT')),
    transaction_type VARCHAR(32) NOT NULL CHECK (transaction_type IN ('PAYMENT', 'REFUND')),
    amount DECIMAL(12,2) NOT NULL,
    payment_status VARCHAR(32) NOT NULL CHECK (payment_status IN ('SUCCESS', 'FAILED', 'VOID')),
    transaction_reference VARCHAR(128),
    paid_at TIMESTAMP NOT NULL,
    CONSTRAINT fk_sales_payments_order_id FOREIGN KEY (order_id) REFERENCES sales_orders(id)
);
COMMENT ON TABLE sales_payments IS '銷售收款紀錄表';
COMMENT ON COLUMN sales_payments.id IS '收款紀錄編號';
COMMENT ON COLUMN sales_payments.order_id IS '銷售訂單編號';
COMMENT ON COLUMN sales_payments.payment_method IS '收款方式（現金／刷卡／電子支付等）';
COMMENT ON COLUMN sales_payments.transaction_type IS '交易類型（收款／退款）';
COMMENT ON COLUMN sales_payments.amount IS '交易金額';
COMMENT ON COLUMN sales_payments.payment_status IS '收款狀態（成功／失敗／作廢）';
COMMENT ON COLUMN sales_payments.transaction_reference IS '支付平台或刷卡交易序號';
COMMENT ON COLUMN sales_payments.paid_at IS '收款時間';
CREATE INDEX idx_sales_payments_order_id ON sales_payments (order_id);

-- [FINANCE] store_daily_closings (門市日結表)
CREATE TABLE IF NOT EXISTS store_daily_closings (
    id VARCHAR(64) PRIMARY KEY,
    store_id VARCHAR(64) NOT NULL, -- External ref: stores.id
    business_date DATE NOT NULL,
    opening_cash_amount DECIMAL(12,2) NOT NULL,
    system_cash_amount DECIMAL(12,2) NOT NULL,
    counted_cash_amount DECIMAL(12,2) NOT NULL,
    cash_difference DECIMAL(12,2) NOT NULL,
    system_card_amount DECIMAL(12,2) NOT NULL,
    actual_card_amount DECIMAL(12,2) NOT NULL,
    system_e_payment_amount DECIMAL(12,2) NOT NULL,
    actual_e_payment_amount DECIMAL(12,2) NOT NULL,
    closing_status VARCHAR(32) NOT NULL CHECK (closing_status IN ('OPEN', 'PENDING_REVIEW', 'CLOSED')),
    closed_by VARCHAR(64) NOT NULL,
    reviewed_by VARCHAR(64),
    closed_at TIMESTAMP,
    CONSTRAINT fk_store_daily_closings_closed_by FOREIGN KEY (closed_by) REFERENCES employees(id),
    CONSTRAINT fk_store_daily_closings_reviewed_by FOREIGN KEY (reviewed_by) REFERENCES employees(id)
);
COMMENT ON TABLE store_daily_closings IS '門市日結表';
COMMENT ON COLUMN store_daily_closings.id IS '日結編號';
COMMENT ON COLUMN store_daily_closings.store_id IS '門市編號';
COMMENT ON COLUMN store_daily_closings.business_date IS '營業日期';
COMMENT ON COLUMN store_daily_closings.opening_cash_amount IS '期初備用金';
COMMENT ON COLUMN store_daily_closings.system_cash_amount IS '系統應有現金';
COMMENT ON COLUMN store_daily_closings.counted_cash_amount IS '實際清點現金';
COMMENT ON COLUMN store_daily_closings.cash_difference IS '現金短溢額（實際減系統應有）';
COMMENT ON COLUMN store_daily_closings.system_card_amount IS '系統刷卡金額';
COMMENT ON COLUMN store_daily_closings.actual_card_amount IS '刷卡機結帳金額';
COMMENT ON COLUMN store_daily_closings.system_e_payment_amount IS '系統電子支付金額';
COMMENT ON COLUMN store_daily_closings.actual_e_payment_amount IS '電子支付對帳金額';
COMMENT ON COLUMN store_daily_closings.closing_status IS '日結狀態（未結帳／已結帳／待覆核）';
COMMENT ON COLUMN store_daily_closings.closed_by IS '結帳員工編號';
COMMENT ON COLUMN store_daily_closings.reviewed_by IS '覆核員工編號';
COMMENT ON COLUMN store_daily_closings.closed_at IS '結帳時間';
CREATE INDEX idx_store_daily_closings_store_id ON store_daily_closings (store_id);
CREATE INDEX idx_store_daily_closings_closed_by ON store_daily_closings (closed_by);
CREATE INDEX idx_store_daily_closings_reviewed_by ON store_daily_closings (reviewed_by);

-- [FINANCE] expense_records (營業費用紀錄表)
CREATE TABLE IF NOT EXISTS expense_records (
    id VARCHAR(64) PRIMARY KEY,
    store_id VARCHAR(64), -- External ref: stores.id
    submitted_by VARCHAR(64) NOT NULL,
    expense_date DATE NOT NULL,
    expense_category VARCHAR(128) NOT NULL,
    description TEXT NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    payment_method VARCHAR(32) NOT NULL CHECK (payment_method IN ('CASH', 'BANK_TRANSFER', 'CREDIT_CARD', 'PETTY_CASH')),
    receipt_number VARCHAR(128),
    expense_status VARCHAR(32) NOT NULL CHECK (expense_status IN ('PENDING', 'APPROVED', 'REJECTED', 'PAID')),
    approved_by VARCHAR(64),
    paid_at TIMESTAMP,
    CONSTRAINT fk_expense_records_submitted_by FOREIGN KEY (submitted_by) REFERENCES employees(id),
    CONSTRAINT fk_expense_records_approved_by FOREIGN KEY (approved_by) REFERENCES employees(id)
);
COMMENT ON TABLE expense_records IS '營業費用紀錄表';
COMMENT ON COLUMN expense_records.id IS '費用紀錄編號';
COMMENT ON COLUMN expense_records.store_id IS '費用歸屬門市編號（可空，代表總公司）';
COMMENT ON COLUMN expense_records.submitted_by IS '申請員工編號';
COMMENT ON COLUMN expense_records.expense_date IS '費用發生日';
COMMENT ON COLUMN expense_records.expense_category IS '費用類別';
COMMENT ON COLUMN expense_records.description IS '費用說明';
COMMENT ON COLUMN expense_records.amount IS '費用金額';
COMMENT ON COLUMN expense_records.payment_method IS '付款方式（現金／轉帳／信用卡等）';
COMMENT ON COLUMN expense_records.receipt_number IS '發票或收據號碼';
COMMENT ON COLUMN expense_records.expense_status IS '費用狀態（待審／核准／退回／已付款）';
COMMENT ON COLUMN expense_records.approved_by IS '核准員工編號';
COMMENT ON COLUMN expense_records.paid_at IS '實際付款時間';
CREATE INDEX idx_expense_records_store_id ON expense_records (store_id);
CREATE INDEX idx_expense_records_submitted_by ON expense_records (submitted_by);
CREATE INDEX idx_expense_records_approved_by ON expense_records (approved_by);

-- [FINANCE] accounts_payable (應付帳款主表)
CREATE TABLE IF NOT EXISTS accounts_payable (
    id VARCHAR(64) PRIMARY KEY,
    supplier_id VARCHAR(64) NOT NULL,
    purchase_order_id VARCHAR(64),
    invoice_number VARCHAR(128) NOT NULL,
    invoice_date DATE NOT NULL,
    due_date DATE NOT NULL,
    invoice_amount DECIMAL(12,2) NOT NULL,
    payable_status VARCHAR(32) NOT NULL CHECK (payable_status IN ('UNPAID', 'PARTIALLY_PAID', 'PAID', 'OVERDUE', 'VOID')),
    created_at TIMESTAMP NOT NULL,
    CONSTRAINT fk_accounts_payable_supplier_id FOREIGN KEY (supplier_id) REFERENCES suppliers(id),
    CONSTRAINT fk_accounts_payable_purchase_order_id FOREIGN KEY (purchase_order_id) REFERENCES purchase_orders(id)
);
COMMENT ON TABLE accounts_payable IS '應付帳款主表';
COMMENT ON COLUMN accounts_payable.id IS '應付帳款編號';
COMMENT ON COLUMN accounts_payable.supplier_id IS '供應商編號';
COMMENT ON COLUMN accounts_payable.purchase_order_id IS '採購訂單編號（可空）';
COMMENT ON COLUMN accounts_payable.invoice_number IS '供應商發票號碼';
COMMENT ON COLUMN accounts_payable.invoice_date IS '發票日期';
COMMENT ON COLUMN accounts_payable.due_date IS '付款到期日';
COMMENT ON COLUMN accounts_payable.invoice_amount IS '應付金額';
COMMENT ON COLUMN accounts_payable.payable_status IS '付款狀態（未付款／部分付款／已付款／逾期／作廢）';
COMMENT ON COLUMN accounts_payable.created_at IS '建檔時間';
CREATE INDEX idx_accounts_payable_supplier_id ON accounts_payable (supplier_id);
CREATE INDEX idx_accounts_payable_purchase_order_id ON accounts_payable (purchase_order_id);

-- [FINANCE] accounts_payable_payments (應付帳款付款紀錄表)
CREATE TABLE IF NOT EXISTS accounts_payable_payments (
    id VARCHAR(64) PRIMARY KEY,
    payable_id VARCHAR(64) NOT NULL,
    paid_by VARCHAR(64) NOT NULL,
    payment_date DATE NOT NULL,
    payment_method VARCHAR(32) NOT NULL CHECK (payment_method IN ('BANK_TRANSFER', 'CHECK', 'CASH')),
    paid_amount DECIMAL(12,2) NOT NULL,
    transaction_reference VARCHAR(128),
    CONSTRAINT fk_accounts_payable_payments_payable_id FOREIGN KEY (payable_id) REFERENCES accounts_payable(id),
    CONSTRAINT fk_accounts_payable_payments_paid_by FOREIGN KEY (paid_by) REFERENCES employees(id)
);
COMMENT ON TABLE accounts_payable_payments IS '應付帳款付款紀錄表';
COMMENT ON COLUMN accounts_payable_payments.id IS '付款紀錄編號';
COMMENT ON COLUMN accounts_payable_payments.payable_id IS '應付帳款編號';
COMMENT ON COLUMN accounts_payable_payments.paid_by IS '付款經辦員工編號';
COMMENT ON COLUMN accounts_payable_payments.payment_date IS '付款日期';
COMMENT ON COLUMN accounts_payable_payments.payment_method IS '付款方式（轉帳／支票等）';
COMMENT ON COLUMN accounts_payable_payments.paid_amount IS '本次付款金額';
COMMENT ON COLUMN accounts_payable_payments.transaction_reference IS '銀行交易或支票號碼';
CREATE INDEX idx_accounts_payable_payments_payable_id ON accounts_payable_payments (payable_id);
CREATE INDEX idx_accounts_payable_payments_paid_by ON accounts_payable_payments (paid_by);

-- [FINANCE] payroll_payments (薪資付款紀錄表)
CREATE TABLE IF NOT EXISTS payroll_payments (
    id VARCHAR(64) PRIMARY KEY,
    salary_record_id VARCHAR(64) NOT NULL,
    paid_amount DECIMAL(12,2) NOT NULL,
    payment_method VARCHAR(32) NOT NULL CHECK (payment_method IN ('BANK_TRANSFER', 'CASH')),
    transaction_reference VARCHAR(128),
    paid_at TIMESTAMP NOT NULL,
    CONSTRAINT fk_payroll_payments_salary_record_id FOREIGN KEY (salary_record_id) REFERENCES salary_records(id)
);
COMMENT ON TABLE payroll_payments IS '薪資付款紀錄表';
COMMENT ON COLUMN payroll_payments.id IS '薪資付款編號';
COMMENT ON COLUMN payroll_payments.salary_record_id IS '薪資紀錄編號';
COMMENT ON COLUMN payroll_payments.paid_amount IS '本次支付金額';
COMMENT ON COLUMN payroll_payments.payment_method IS '付款方式（轉帳／現金等）';
COMMENT ON COLUMN payroll_payments.transaction_reference IS '銀行交易序號';
COMMENT ON COLUMN payroll_payments.paid_at IS '實際付款時間';
CREATE INDEX idx_payroll_payments_salary_record_id ON payroll_payments (salary_record_id);

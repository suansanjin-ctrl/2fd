# 房东收租 PWA（Vite + React + IndexedDB）

本项目是一个离线可用的房东收租管理工具，基于 Vite + React，数据存储在浏览器 IndexedDB 中。支持每套房不同交租日，自动生成当月账单。

## 功能概览
- Dashboard：本月统计、7 天内应收、30 天内合同到期
- Bills：按月份筛选、状态筛选、部分收款、批量标记已收
- Tenants / Properties / Leases：完整 CRUD
- Import：导入 properties / tenants / leases 三类 CSV
- Backup：导出全量 JSON、导入 JSON 覆盖、导出账单 CSV
- PWA：离线可打开、支持安装到桌面/主屏

## 数据结构
- `properties(property_id,name,address,status,notes)`
- `tenants(tenant_id,name,phone,notes)`
- `leases(lease_id,property_id,tenant_id,start_date,end_date,rent_amount,deposit_amount,rent_due_day,grace_days,pay_cycle_months,payment_method,contract_ref,notes)`
- `rentRecords(record_id,lease_id,period,due_date,deadline_date,amount,status,paid_amount,paid_date,proof_ref,notes,created_at,updated_at)`

### 账单规则
- `period` 格式：`YYYY-MM`
- 进入 Dashboard 时自动为所有有效合同生成当月 rentRecords（若不存在则创建）
- `due_date = 当月 rent_due_day 号（若该月无此日，取当月最后一天）`
- `deadline_date = due_date + grace_days`
- `status`：UNPAID / PARTIAL / PAID / OVERDUE
- `today > deadline_date` 且 `paid_amount < amount` => OVERDUE
- `paid_amount >= amount` => PAID；`0 < paid_amount < amount` => PARTIAL

## 本地开发
```bash
npm install
npm run dev
```

## 构建
```bash
npm run build
npm run preview
```

## 部署到 GitHub Pages
本项目使用 `HashRouter` + `base: './'`，可直接部署到子路径。

1. 构建
```bash
npm run build
```

2. 推送 `dist` 到 `gh-pages` 分支
```bash
git subtree push --prefix dist origin gh-pages
```

3. 在 GitHub 仓库设置 `Settings -> Pages`，选择 `gh-pages` 分支并保存。

访问页面后，可通过浏览器“添加到主屏/安装应用”启用 PWA 离线使用。

## CSV 导入说明
CSV 表头必须与字段名一致：
- `properties`：property_id, name, address, status, notes
- `tenants`：tenant_id, name, phone, notes
- `leases`：lease_id, property_id, tenant_id, start_date, end_date, rent_amount, deposit_amount, rent_due_day, grace_days, pay_cycle_months, payment_method, contract_ref, notes

字段留空时将自动忽略或使用默认值（如 `pay_cycle_months=1`）。

## 说明
- 数据仅保存在当前浏览器，清除浏览器数据会丢失本地记录。
- 建议定期使用 Backup 导出 JSON 做本地备份。

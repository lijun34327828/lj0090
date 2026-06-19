## 1. 架构设计

```mermaid
flowchart TB
    subgraph 前端["前端 (端口 3861)"]
        A["React 应用"] --> B["套餐配置画布"]
        A --> C["费用演算面板"]
        A --> D["拖拽排序组件"]
    end
    subgraph 后端["后端 (端口 8870)"]
        E["Express API 服务"] --> F["套餐匹配引擎"]
        E --> G["费用计算引擎"]
        E --> H["超时拦截校验"]
    end
    A -->|"HTTP API"| E
    E -->|"计算结果"| A
```

## 2. 技术说明

- 前端：React@18 + TailwindCSS@3 + Vite
- 初始化工具：Vite
- 后端：Express@4（端口 8870）
- 数据库：无，使用内存数据存储（调试工具场景）
- 拖拽库：@dnd-kit/core + @dnd-kit/sortable（轻量级 React 拖拽方案）

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 主页面，包含套餐配置画布与费用演算面板 |

## 4. API 定义

### 4.1 套餐配置 API

```typescript
interface DiscountRule {
  id: string;
  percentage: number;      // 折扣百分比，如 80 表示 8 折
  startTime: string;       // 折扣开始时间 HH:mm
  endTime: string;         // 折扣结束时间 HH:mm
  enabled: boolean;
}

interface PromoStyle {
  fontSize: number;        // 字号 px
  color: string;           // 颜色 hex
  bold: boolean;
  italic: boolean;
}

interface RentalPackage {
  id: string;
  type: "hourly" | "daily" | "weekly";
  name: string;
  basePrice: number;       // 基础定价（元）
  maxDuration: number;     // 可用时长上限（小时）
  discountRules: DiscountRule[];
  promoText: string;       // 优惠宣传文字
  promoStyle: PromoStyle;
  order: number;           // 排序
}

// POST /api/packages - 保存套餐配置
// 请求体：RentalPackage[]
// 响应：{ success: boolean }

// GET /api/packages - 获取套餐配置
// 响应：RentalPackage[]
```

### 4.2 费用演算 API

```typescript
interface CalculateRequest {
  durationHours: number;   // 模拟租借时长（小时）
  packages: RentalPackage[];
}

interface CalculateResponse {
  matched: boolean;
  packageId: string | null;
  packageName: string | null;
  basePrice: number;
  discountApplied: boolean;
  discountPercentage: number | null;
  finalAmount: number;
  blocked: boolean;
  blockedReason: string | null;
  breakdown: {
    label: string;
    amount: number;
  }[];
}

// POST /api/calculate - 计算租借费用
// 请求体：CalculateRequest
// 响应：CalculateResponse
```

## 5. 服务架构图

```mermaid
flowchart LR
    A["Express Router"] --> B["Package Controller"]
    A --> C["Calculate Controller"]
    B --> D["Package Service"]
    C --> E["Match Engine"]
    C --> F["Fee Calculator"]
    E --> G["Duration Validator"]
    F --> H["Discount Applier"]
```

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    "RentalPackage" {
        string id PK
        string type
        string name
        number basePrice
        number maxDuration
        string promoText
        number order
    }
    "DiscountRule" {
        string id PK
        string packageId FK
        number percentage
        string startTime
        string endTime
        boolean enabled
    }
    "PromoStyle" {
        string packageId FK
        number fontSize
        string color
        boolean bold
        boolean italic
    }
    "RentalPackage" ||--o{ "DiscountRule" : "has"
    "RentalPackage" ||--|| "PromoStyle" : "has"
```

### 6.2 数据定义

本项目为调试工具，使用内存数据存储，无需 DDL。初始数据通过前端默认配置提供：

- 小时体验套餐：基础定价 5 元，上限 3 小时
- 全天无限租套餐：基础定价 25 元，上限 24 小时
- 短期周租套餐：基础定价 99 元，上限 168 小时

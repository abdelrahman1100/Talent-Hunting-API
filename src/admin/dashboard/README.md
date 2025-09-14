# Admin Dashboard API Documentation

## Overview

This module provides comprehensive analytics and dashboard endpoints for the admin panel. All endpoints are prefixed with `/api/admin/dashboard/`.

## Endpoints

### 1. Overview Statistics

**GET** `/api/admin/dashboard/overview`

Returns high-level statistics for the dashboard overview.

**Response:**

```typescript
{
  totalUsers: number,
  totalActiveUsers: number,
  totalInactiveUsers: number,
  totalRoles: number,
  totalCompanies: number,
  totalDepartments: number,
  recentRegistrations: number, // last 30 days
  systemActivity: number // active sessions
}
```

**Example:**

```javascript
const response = await fetch('/api/admin/dashboard/overview');
const data = await response.json();
// data = {
//   totalUsers: 1250,
//   totalActiveUsers: 1180,
//   totalInactiveUsers: 70,
//   totalRoles: 8,
//   totalCompanies: 45,
//   totalDepartments: 120,
//   recentRegistrations: 23,
//   systemActivity: 15
// }
```

---

### 2. User Analytics

**GET** `/api/admin/dashboard/user-analytics?period=30d`

Returns detailed user analytics with configurable time periods.

**Query Parameters:**

- `period` (optional): `'30d' | '90d' | '1y'` (default: `'30d'`)

**Response:**

```typescript
{
  userGrowth: Array<{date: string, count: number}>,
  usersByDepartment: Array<{department: string, count: number}>,
  usersByCompany: Array<{company: string, count: number}>,
  userStatusBreakdown: {active: number, inactive: number, pending: number}
}
```

**Example:**

```javascript
const response = await fetch('/api/admin/dashboard/user-analytics?period=90d');
const data = await response.json();
// data = {
//   userGrowth: [
//     {date: '2024-01-01', count: 5},
//     {date: '2024-01-02', count: 3},
//     // ...
//   ],
//   usersByDepartment: [
//     {department: 'Engineering', count: 45},
//     {department: 'Sales', count: 32},
//     // ...
//   ],
//   usersByCompany: [
//     {company: 'Tech Corp', count: 67},
//     {company: 'Innovation Inc', count: 43},
//     // ...
//   ],
//   userStatusBreakdown: {
//     active: 1180,
//     inactive: 70,
//     pending: 0
//   }
// }
```

---

### 3. Role Analytics

**GET** `/api/admin/dashboard/role-analytics`

Returns role distribution and assignment analytics.

**Response:**

```typescript
{
  roleDistribution: Array<{roleName: string, userCount: number}>,
  roleAssignmentTrend: Array<{date: string, assignments: number}>,
  permissionUsage: Array<{permission: string, usage: number}>
}
```

**Example:**

```javascript
const response = await fetch('/api/admin/dashboard/role-analytics');
const data = await response.json();
// data = {
//   roleDistribution: [
//     {roleName: 'Admin', userCount: 5},
//     {roleName: 'Manager', userCount: 23},
//     {roleName: 'Employee', userCount: 1222},
//     // ...
//   ],
//   roleAssignmentTrend: [
//     {date: '2024-01-01', assignments: 3},
//     {date: '2024-01-02', assignments: 1},
//     // ...
//   ],
//   permissionUsage: [
//     {permission: 'user_create', usage: 45},
//     {permission: 'user_read', usage: 120},
//     // ...
//   ]
// }
```

---

### 4. Company Analytics

**GET** `/api/admin/dashboard/company-analytics`

Returns company-related analytics and statistics.

**Response:**

```typescript
{
  companiesByCategory: Array<{category: string, count: number}>,
  employeeDistribution: Array<{company: string, employeeCount: number}>,
  companyGrowth: Array<{date: string, count: number}>,
  locationDistribution: Array<{location: string, count: number}>
}
```

**Example:**

```javascript
const response = await fetch('/api/admin/dashboard/company-analytics');
const data = await response.json();
// data = {
//   companiesByCategory: [
//     {category: 'Technology', count: 15},
//     {category: 'Healthcare', count: 8},
//     // ...
//   ],
//   employeeDistribution: [
//     {company: 'Tech Corp', employeeCount: 67},
//     {company: 'Innovation Inc', employeeCount: 43},
//     // ...
//   ],
//   companyGrowth: [
//     {date: '2024-01-01', count: 2},
//     {date: '2024-01-02', count: 1},
//     // ...
//   ],
//   locationDistribution: [
//     {location: 'New York', count: 12},
//     {location: 'San Francisco', count: 8},
//     // ...
//   ]
// }
```

---

### 5. Activity Analytics

**GET** `/api/admin/dashboard/activity-analytics?period=7d`

Returns system activity and usage patterns.

**Query Parameters:**

- `period` (optional): `'7d' | '30d' | '90d'` (default: `'7d'`)

**Response:**

```typescript
{
  loginPatterns: Array<{hour: number, day: string, count: number}>,
  recentActivities: Array<{
    type: 'user_created' | 'role_assigned' | 'company_created',
    description: string,
    timestamp: string,
    user: string
  }>,
  peakUsageTimes: Array<{time: string, users: number}>
}
```

**Example:**

```javascript
const response = await fetch(
  '/api/admin/dashboard/activity-analytics?period=30d',
);
const data = await response.json();
// data = {
//   loginPatterns: [
//     {hour: 9, day: '2024-01-01', count: 15},
//     {hour: 10, day: '2024-01-01', count: 23},
//     // ...
//   ],
//   recentActivities: [
//     {
//       type: 'user_created',
//       description: 'New user John Doe registered',
//       timestamp: '2024-01-15T10:30:00Z',
//       user: 'admin@example.com'
//     },
//     // ...
//   ],
//   peakUsageTimes: [
//     {time: '09:00', users: 45},
//     {time: '10:00', users: 67},
//     // ...
//   ]
// }
```

---

### 6. System Health

**GET** `/api/admin/dashboard/system-health`

Returns system health and performance metrics.

**Response:**

```typescript
{
  serverStatus: 'healthy' | 'warning' | 'error',
  databaseConnections: number,
  apiResponseTime: number,
  errorRate: number,
  uptime: string
}
```

**Example:**

```javascript
const response = await fetch('/api/admin/dashboard/system-health');
const data = await response.json();
// data = {
//   serverStatus: 'healthy',
//   databaseConnections: 12,
//   apiResponseTime: 85,
//   errorRate: 0.0023,
//   uptime: '15h 30m'
// }
```

---

## Frontend Integration Examples

### React Hook Example

```javascript
import { useState, useEffect } from 'react';

const useDashboardData = (endpoint, params = {}) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const queryString = new URLSearchParams(params).toString();
        const url = `/api/admin/dashboard/${endpoint}${queryString ? `?${queryString}` : ''}`;

        const response = await fetch(url);
        if (!response.ok) {
          throw new Error('Failed to fetch dashboard data');
        }

        const result = await response.json();
        setData(result);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [endpoint, JSON.stringify(params)]);

  return { data, loading, error };
};

// Usage
const DashboardComponent = () => {
  const { data: overview, loading } = useDashboardData('overview');
  const { data: userAnalytics } = useDashboardData('user-analytics', {
    period: '30d',
  });

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <h1>Dashboard</h1>
      <div>Total Users: {overview?.totalUsers}</div>
      {/* Render other dashboard components */}
    </div>
  );
};
```

### Chart.js Integration Example

```javascript
import { Line, Bar, Doughnut } from 'react-chartjs-2';

const UserGrowthChart = ({ data }) => {
  const chartData = {
    labels: data.userGrowth.map((item) => item.date),
    datasets: [
      {
        label: 'User Growth',
        data: data.userGrowth.map((item) => item.count),
        borderColor: 'rgb(75, 192, 192)',
        tension: 0.1,
      },
    ],
  };

  return <Line data={chartData} />;
};

const DepartmentDistributionChart = ({ data }) => {
  const chartData = {
    labels: data.usersByDepartment.map((item) => item.department),
    datasets: [
      {
        data: data.usersByDepartment.map((item) => item.count),
        backgroundColor: [
          '#FF6384',
          '#36A2EB',
          '#FFCE56',
          '#4BC0C0',
          '#9966FF',
        ],
      },
    ],
  };

  return <Doughnut data={chartData} />;
};
```

## Error Handling

All endpoints return appropriate HTTP status codes:

- `200`: Success
- `500`: Internal Server Error

Error responses follow this format:

```typescript
{
  statusCode: number,
  message: string,
  error: string
}
```

## Performance Notes

- All analytics queries are optimized with database indexes
- Mock data is used for some complex analytics (activity patterns, system health)
- Consider implementing caching for frequently accessed data
- Large datasets are paginated where appropriate

## Future Enhancements

- Real-time analytics with WebSocket connections
- Export functionality for reports
- Custom date range selection
- Advanced filtering options
- Caching layer for improved performance

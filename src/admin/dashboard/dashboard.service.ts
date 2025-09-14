import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, MoreThanOrEqual } from 'typeorm';
import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { User } from '../user/entities/user.entity';
import { Role } from '../role/entities/role.entity';
import { Company } from '../company/entities/company.entity';
import { Department } from '../department/entities/department.entity';
import { Category } from '../category/entities/category.entity';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
    @InjectRepository(Department)
    private readonly departmentRepository: Repository<Department>,
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  // 1. Overview Statistics
  async getOverview() {
    try {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const [
        totalUsers,
        totalActiveUsers,
        totalInactiveUsers,
        totalRoles,
        totalCompanies,
        totalDepartments,
        recentRegistrations,
      ] = await Promise.all([
        this.userRepository.count(),
        this.userRepository.count({ where: { status: 'active' } }),
        this.userRepository.count({ where: { status: 'inactive' } }),
        this.roleRepository.count(),
        this.companyRepository.count(),
        this.departmentRepository.count(),
        this.userRepository.count({
          where: {
            generated_date: MoreThanOrEqual(thirtyDaysAgo),
          },
        }),
      ]);

      return {
        totalUsers,
        totalActiveUsers,
        totalInactiveUsers,
        totalRoles,
        totalCompanies,
        totalDepartments,
        recentRegistrations,
        systemActivity: Math.floor(Math.random() * 50) + 10, // Mock data for now
      };
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to fetch overview statistics',
      );
    }
  }

  // 2. User Analytics
  async getUserAnalytics(period: string = '30d') {
    try {
      const days = this.getDaysFromPeriod(period);
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      // User growth over time
      const userGrowth = await this.getUserGrowthData(startDate);

      // Users by department
      const usersByDepartment = await this.userRepository
        .createQueryBuilder('user')
        .leftJoin('user.department', 'department')
        .select('department.name', 'department')
        .addSelect('COUNT(user.id)', 'count')
        .where('department.name IS NOT NULL')
        .groupBy('department.name')
        .getRawMany();

      // Users by company
      const usersByCompany = await this.userRepository
        .createQueryBuilder('user')
        .leftJoin('user.department', 'department')
        .leftJoin('department.company', 'company')
        .select('company.name', 'company')
        .addSelect('COUNT(user.id)', 'count')
        .where('company.name IS NOT NULL')
        .groupBy('company.name')
        .getRawMany();

      // User status breakdown
      const userStatusBreakdown = await this.userRepository
        .createQueryBuilder('user')
        .select('user.status', 'status')
        .addSelect('COUNT(user.id)', 'count')
        .groupBy('user.status')
        .getRawMany();

      const statusBreakdown = {
        active: 0,
        inactive: 0,
        pending: 0,
      };

      userStatusBreakdown.forEach((item) => {
        statusBreakdown[item.status] = parseInt(item.count);
      });

      return {
        userGrowth,
        usersByDepartment: usersByDepartment.map((item) => ({
          department: item.department || 'No Department',
          count: parseInt(item.count),
        })),
        usersByCompany: usersByCompany.map((item) => ({
          company: item.company || 'No Company',
          count: parseInt(item.count),
        })),
        userStatusBreakdown: statusBreakdown,
      };
    } catch (error) {
      throw new InternalServerErrorException('Failed to fetch user analytics');
    }
  }

  // 3. Role Analytics
  async getRoleAnalytics() {
    try {
      // Role distribution
      const roleDistribution = await this.roleRepository
        .createQueryBuilder('role')
        .leftJoin('role.users', 'user')
        .select('role.name', 'roleName')
        .addSelect('COUNT(user.id)', 'userCount')
        .groupBy('role.id')
        .addGroupBy('role.name')
        .getRawMany();

      // Role assignment trend (mock data for now)
      const roleAssignmentTrend = this.generateMockTrendData(30);

      // Permission usage (mock data for now)
      const permissionUsage = [
        { permission: 'user_create', usage: 45 },
        { permission: 'user_read', usage: 120 },
        { permission: 'user_update', usage: 67 },
        { permission: 'user_delete', usage: 12 },
        { permission: 'role_manage', usage: 23 },
      ];

      return {
        roleDistribution: roleDistribution.map((item) => ({
          roleName: item.roleName,
          userCount: parseInt(item.userCount),
        })),
        roleAssignmentTrend,
        permissionUsage,
      };
    } catch (error) {
      throw new InternalServerErrorException('Failed to fetch role analytics');
    }
  }

  // 4. Company Analytics
  async getCompanyAnalytics() {
    try {
      // Companies by category
      const companiesByCategory = await this.companyRepository
        .createQueryBuilder('company')
        .leftJoin('company.category', 'category')
        .select('category.name', 'category')
        .addSelect('COUNT(company.id)', 'count')
        .groupBy('category.name')
        .getRawMany();

      // Employee distribution
      const employeeDistribution = await this.companyRepository
        .createQueryBuilder('company')
        .select('company.name', 'company')
        .addSelect('company.employee_count', 'employeeCount')
        .orderBy('company.employee_count', 'DESC')
        .getRawMany();

      // Company growth (mock data for now)
      const companyGrowth = this.generateMockTrendData(365);

      // Location distribution
      const locationDistribution = await this.companyRepository
        .createQueryBuilder('company')
        .select('company.location', 'location')
        .addSelect('COUNT(company.id)', 'count')
        .groupBy('company.location')
        .getRawMany();

      return {
        companiesByCategory: companiesByCategory.map((item) => ({
          category: item.category || 'No Category',
          count: parseInt(item.count),
        })),
        employeeDistribution: employeeDistribution.map((item) => ({
          company: item.company,
          employeeCount: item.employeeCount,
        })),
        companyGrowth,
        locationDistribution: locationDistribution.map((item) => ({
          location: item.location,
          count: parseInt(item.count),
        })),
      };
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to fetch company analytics',
      );
    }
  }

  // 5. Activity Analytics
  async getActivityAnalytics(period: string = '7d') {
    try {
      const days = this.getDaysFromPeriod(period);
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      // Login patterns (mock data for now)
      const loginPatterns = this.generateLoginPatterns(days);

      // Recent activities (mock data for now)
      const recentActivities = [
        {
          type: 'user_created',
          description: 'New user John Doe registered',
          timestamp: new Date().toISOString(),
          user: 'admin@example.com',
        },
        {
          type: 'role_assigned',
          description: 'Role "Manager" assigned to user',
          timestamp: new Date(Date.now() - 3600000).toISOString(),
          user: 'admin@example.com',
        },
        {
          type: 'company_created',
          description: 'New company "Tech Corp" added',
          timestamp: new Date(Date.now() - 7200000).toISOString(),
          user: 'admin@example.com',
        },
      ];

      // Peak usage times (mock data for now)
      const peakUsageTimes = this.generatePeakUsageTimes();

      return {
        loginPatterns,
        recentActivities,
        peakUsageTimes,
      };
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to fetch activity analytics',
      );
    }
  }

  // 6. System Health
  async getSystemHealth() {
    try {
      // Mock system health data
      const serverStatus = 'healthy';
      const databaseConnections = Math.floor(Math.random() * 20) + 5;
      const apiResponseTime = Math.floor(Math.random() * 100) + 50;
      const errorRate = Math.random() * 0.05; // 0-5%
      const uptime = this.formatUptime(
        Math.floor(Math.random() * 86400) + 3600,
      ); // 1-24 hours

      return {
        serverStatus,
        databaseConnections,
        apiResponseTime,
        errorRate: parseFloat(errorRate.toFixed(4)),
        uptime,
      };
    } catch (error) {
      throw new InternalServerErrorException('Failed to fetch system health');
    }
  }

  // Helper methods
  private getDaysFromPeriod(period: string): number {
    switch (period) {
      case '7d':
        return 7;
      case '30d':
        return 30;
      case '90d':
        return 90;
      case '1y':
        return 365;
      default:
        return 30;
    }
  }

  private async getUserGrowthData(startDate: Date) {
    const userGrowth: Array<{ date: string; count: number }> = [];
    const currentDate = new Date(startDate);

    while (currentDate <= new Date()) {
      const endDate = new Date(currentDate);
      endDate.setDate(endDate.getDate() + 1);

      const count = await this.userRepository.count({
        where: {
          generated_date: Between(currentDate, endDate),
        },
      });

      userGrowth.push({
        date: currentDate.toISOString().split('T')[0],
        count,
      });

      currentDate.setDate(currentDate.getDate() + 1);
    }

    return userGrowth;
  }

  private generateMockTrendData(days: number) {
    const trend: Array<{ date: string; assignments: number }> = [];
    const currentDate = new Date();
    currentDate.setDate(currentDate.getDate() - days);

    for (let i = 0; i < days; i++) {
      const date = new Date(currentDate);
      date.setDate(date.getDate() + i);

      trend.push({
        date: date.toISOString().split('T')[0],
        assignments: Math.floor(Math.random() * 10) + 1,
      });
    }

    return trend;
  }

  private generateLoginPatterns(days: number) {
    const patterns: Array<{ hour: number; day: string; count: number }> = [];
    const currentDate = new Date();
    currentDate.setDate(currentDate.getDate() - days);

    for (let i = 0; i < days; i++) {
      const date = new Date(currentDate);
      date.setDate(date.getDate() + i);

      for (let hour = 0; hour < 24; hour++) {
        patterns.push({
          hour,
          day: date.toISOString().split('T')[0],
          count: Math.floor(Math.random() * 20) + 1,
        });
      }
    }

    return patterns;
  }

  private generatePeakUsageTimes() {
    const times: Array<{ time: string; users: number }> = [];
    for (let hour = 0; hour < 24; hour++) {
      times.push({
        time: `${hour.toString().padStart(2, '0')}:00`,
        users: Math.floor(Math.random() * 50) + 10,
      });
    }
    return times;
  }

  private formatUptime(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  }
}

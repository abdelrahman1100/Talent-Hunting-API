import { DepartmentController } from './department/department.controller';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Category } from './category/entities/category.entity';
import { Privilege } from './privilege/entities/privilege.entity';
import { Role } from './role/entities/role.entity';
import { User } from './user/entities/user.entity';
import { RoleController } from './role/role.controller';
import { UserController } from './user/user.controller';
import { CategoryController } from './category/category.controller';
import { PrivilegeController } from './privilege/privilege.controller';
import { CategoryService } from './category/providers/category.service';
import { PrivilegeService } from './privilege/providers/privilege.service';
import { CompanyService } from './company/providers/company.service';
import { RoleService } from './role/providers/role.service';
import { CreateRoleProvider } from './role/providers/create-role.provider';
import { UpdateRoleProvider } from './role/providers/update-role.provider';
import { DepartmentService } from './department/providers/department.service';
import { UserService } from './user/providers/user.service';
import { CreateUserProvider } from './user/providers/create-user.provider';
import { UpdateUserProvider } from './user/providers/update-user.provider';
import { Department } from './department/entities/department.entity';
import { Company } from './company/entities/company.entity';
import { LookupDetail } from './LockUp/entities/lookup_details.entity';
import { CompanyController } from './company/company.controller';
import { UserValidatorService } from './user/providers/user-validator.provider';
import { LookupMaster } from './LockUp/entities/lookup_master.entity';
import { LookupController } from './LockUp/lockup.controller';
import { LookupService } from './LockUp/providers/lockup.service';
import { DashboardModule } from './dashboard/dashboard.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Category,
      Privilege,
      Role,
      User,
      Department,
      Company,
      User,
      LookupMaster,
      LookupDetail,
    ]),
    DashboardModule,
  ],
  controllers: [
    CategoryController,
    PrivilegeController,
    RoleController,
    UserController,
    DepartmentController,
    CompanyController,
    LookupController,
  ],
  providers: [
    CategoryService,
    PrivilegeService,
    RoleService,
    CreateRoleProvider,
    UpdateRoleProvider,
    CompanyService,
    DepartmentService,
    UserService,
    UpdateUserProvider,
    CreateUserProvider,
    UserValidatorService,
    LookupService,
  ],
  exports: [
    CategoryService,
    PrivilegeService,
    RoleService,
    CompanyService,
    DepartmentService,
    UserService,
    TypeOrmModule,
    UserValidatorService,
    LookupService,
  ],
})
export class AdminModule {}

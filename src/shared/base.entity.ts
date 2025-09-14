import {
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  BaseEntity as TypeOrmBaseEntity,
} from 'typeorm';

export abstract class BaseEntity extends TypeOrmBaseEntity {
  // Unique identifier for the entity
  @PrimaryGeneratedColumn()
  id: number;

  // status of the entity
  @Column({
    type: 'enum',
    enum: ['active', 'inactive'],
    default: 'active',
  })
  status: 'active' | 'inactive';

  // User tracking fields --> null for user register not created
  @Column({ nullable: true })
  created_by: number;

  @Column({ nullable: true })
  last_updated_by: number;

  // Timestamps
  @CreateDateColumn({
    type: 'timestamp with time zone',
    default: () => 'CURRENT_TIMESTAMP',
  })
  generated_date: Date;

  @UpdateDateColumn({
    type: 'timestamp with time zone',
    default: () => 'CURRENT_TIMESTAMP',
  })
  last_updated_date: Date;
}

// lookup-detail.entity.ts
import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { LookupMaster } from './lookup_master.entity';
import { BaseEntity } from '@/shared/base.entity';

@Entity({ name: 'lookup_detail', schema: 'admin' })
export class LookupDetail extends BaseEntity{
  // @PrimaryGeneratedColumn()
  // id: number;

  @Column({ type: 'varchar', length: 255 })
  value: string; // 'male', 'us'

  @Column({ type: 'varchar', length: 255 })
  label: string; // 'Male', 'United States'

  @ManyToOne(() => LookupMaster, (master) => master.details, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'master_id' })
  master: LookupMaster;
}

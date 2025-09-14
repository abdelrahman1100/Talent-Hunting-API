// lookup-master.entity.ts
import { Entity, Column, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { LookupDetail } from './lookup_details.entity';
import { BaseEntity } from '@/shared/base.entity';

@Entity({ name: 'lookup_master', schema: 'admin' })
export class LookupMaster extends BaseEntity {
  // @PrimaryGeneratedColumn()
  // id: number;

  @Column({ type: 'varchar', length: 255, unique: true })
  name: string; // gender, nationality...

  @Column({ type: 'varchar', length: 255 })
  label: string; // "Gender", "Nationality"...

  @OneToMany(() => LookupDetail, (detail) => detail.master, {
    cascade: true,
    eager: true,
  })
  details: LookupDetail[];
}

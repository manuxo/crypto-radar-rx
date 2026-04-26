import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
} from 'typeorm';

@Entity('bitcoin_prices')
export class PriceEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  description!: string;

  @Column({ type: 'decimal', precision: 18, scale: 2 })
  price!: number;

  @Column({ type: 'bigint' })
  createdTimestamp!: number;

  @CreateDateColumn()
  savedAt!: Date;
}

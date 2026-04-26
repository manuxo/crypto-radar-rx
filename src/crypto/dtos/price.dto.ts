export class PriceDto {
  price!: number;
  description!: string;
  createdTimestamp!: number;

  toString = () =>
    `${this.description}: $${this.price.toFixed(2)} t: ${new Date(this.createdTimestamp).toString()}`;

  toJsonString = () => JSON.stringify(this);
}

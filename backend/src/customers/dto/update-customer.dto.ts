import { PartialType } from '@nestjs/mapped-types';
import { CreateCustomerDto } from './create-customer.dto';

// PartialType = Tous les champs de CreateCustomerDto deviennent optionnels
export class UpdateCustomerDto extends PartialType(CreateCustomerDto) {}
import { Observable } from 'rxjs';
import { DigitalSpaceResponse } from '@domain/entities/digital-space.entity';

export interface DigitalSpaceRepository {
  getDigitalSpace(): Observable<DigitalSpaceResponse>;
} 
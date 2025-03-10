export class NotificationCenterEntity {
    notificationsId: string[];
  
    constructor(data?: Partial<NotificationCenterEntity>) {
        this.notificationsId = data?.notificationsId || [];
    }
}
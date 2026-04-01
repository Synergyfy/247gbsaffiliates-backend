import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SystemSetting } from './entities/system-setting.entity';

@Injectable()
export class SettingsService implements OnModuleInit {
  private readonly logger = new Logger(SettingsService.name);

  constructor(
    @InjectRepository(SystemSetting)
    private settingsRepo: Repository<SystemSetting>,
  ) {}

  async onModuleInit() {
    await this.seedDefaults();
  }

  private async seedDefaults() {
    const defaults = [
      { key: 'SITE_NAME', value: '247 Affiliate Platform', description: 'Main platform title' },
      { key: 'SUPPORT_EMAIL', value: 'support@247affiliates.com', description: 'Email for user inquiries' },
      { key: 'COMMISSION_RATE', value: '10', description: 'Default commission percentage for agents' },
      { key: 'MAINTENANCE_MODE', value: 'false', description: 'Toggle site visibility' },
    ];
    
    for (const d of defaults) {
      const exists = await this.settingsRepo.findOne({ where: { key: d.key } });
      if (!exists) {
        await this.settingsRepo.save(this.settingsRepo.create(d));
      }
    }
    this.logger.log('Platform settings seeded.');
  }

  async getAll() {
    return this.settingsRepo.find();
  }

  async getOne(key: string) {
    const setting = await this.settingsRepo.findOne({ where: { key } });
    return setting?.value || null;
  }

  async setOne(key: string, value: string) {
    let setting = await this.settingsRepo.findOne({ where: { key } });
    if (setting) {
      setting.value = value;
    } else {
      setting = this.settingsRepo.create({ key, value });
    }
    return this.settingsRepo.save(setting);
  }
}

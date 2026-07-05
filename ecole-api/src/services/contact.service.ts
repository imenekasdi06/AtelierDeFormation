import { AppError } from '../utils/app-error.js';
import type { ContactRepository } from '../repositories/contact.repository.js';
import type { SubmitContactDto, ContactFilters, MarkReadDto } from '../schemas/contact.schema.js';
import { sendEmail } from './email.service.js';
import { env } from '../config/env.js';
import type { FastifyBaseLogger } from 'fastify';

export class ContactService {
  constructor(
    private readonly contactRepo: ContactRepository,
    private readonly logger: FastifyBaseLogger,
  ) {}

  async findAll(filters: ContactFilters) {
    return this.contactRepo.findAll(filters);
  }

  async findById(id: string) {
    const message = await this.contactRepo.findById(id);
    if (!message) {
      throw new AppError('CONTACT_NOT_FOUND', 'Contact message not found.');
    }
    return message;
  }

  async submit(dto: SubmitContactDto) {
    const message = await this.contactRepo.create(dto);

    // Notify admin (best-effort)
    this.notifyAdmin(dto).catch((err) => {
      this.logger.error({ err }, 'Failed to send contact notification email');
    });

    return message;
  }

  async markRead(id: string, dto: MarkReadDto) {
    await this.findById(id);
    return this.contactRepo.updateReadStatus(id, dto);
  }

  async delete(id: string) {
    await this.findById(id);
    await this.contactRepo.delete(id);
  }

  private async notifyAdmin(dto: SubmitContactDto): Promise<void> {
    await sendEmail({
      to: env.SMTP_FROM,
      subject: `[${env.APP_NAME}] Nouveau message de contact: ${dto.subject}`,
      html: `
        <h2>Nouveau message de contact</h2>
        <p><strong>Nom:</strong> ${dto.name}</p>
        <p><strong>Email:</strong> ${dto.email}</p>
        <p><strong>Sujet:</strong> ${dto.subject}</p>
        <hr>
        <p>${dto.message.replace(/\n/g, '<br>')}</p>
      `,
    });
  }
}

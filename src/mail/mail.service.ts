export interface IMailService {
  sendMail(recipient: string, subject: string, content: string): Promise<void>;
}

// Fake mail service. Only print to console.
export class MailService implements IMailService {
  async sendMail(
    recipient: string,
    subject: string,
    content: string
  ): Promise<void> {
    console.log("Email:", { recipient, subject, content });
  }
}

export const mailSvc = new MailService();

import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Links } from '../../../core/constants/links';
import { Constants } from '../../../core/constants/constants';
import { FaqAccordionComponent } from '../../../features/components/support/faq-accordion/faq-accordion.component';
import { SupportContactService } from '../../../features/services/support-contact-service/support-contact.service';
import { FEATURED_FAQ_ITEMS, SUPPORT_TOPICS } from '../../../features/constants/support.constant';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { TranslatePipe } from '../../../shared/pipes/translate/translate.pipe';
import { SvgIconComponent } from '../../../shared/components/svg-icon/svg-icon.component';

import type { Params } from '@angular/router';
import type { IFaqItem, ISupportTopic } from '../../../features/models/support.model';

@Component({
  selector: 'app-support-page',
  templateUrl: './support-page.component.html',
  styleUrl: './support-page.component.scss',
  imports: [SvgIconComponent, RouterLink, FaqAccordionComponent, ButtonComponent, TranslatePipe],
})
export class SupportPageComponent {
  private readonly supportContactService: SupportContactService = inject(SupportContactService);

  protected readonly topics: readonly ISupportTopic[] = SUPPORT_TOPICS;

  protected readonly featuredFaq: readonly IFaqItem[] = FEATURED_FAQ_ITEMS;

  protected readonly faqLink: string = `/${Links.SUPPORT_FAQ_URL}`;

  public topicQueryParams(topic: ISupportTopic): Params | null {
    return topic.category ? { [Constants.CATEGORY_QUERY_PARAM]: topic.category } : null;
  }

  public onSendMessage(): void {
    this.supportContactService.openMessageForm();
  }
}

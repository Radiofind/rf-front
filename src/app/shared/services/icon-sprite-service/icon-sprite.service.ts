import { inject, PLATFORM_ID, Service } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Constants } from '../../../core/constants/constants';
import { ICON_SPRITE_URL } from '../../../core/constants/icon-sprite.constant';
import { LoaderService } from '../loader-service/loader.service';

@Service()
export class IconSpriteService {
  private readonly loaderService: LoaderService = inject(LoaderService);

  private readonly isBrowser: boolean = isPlatformBrowser(inject(PLATFORM_ID));

  public init(): void {
    if (!this.isBrowser) {
      return;
    }

    this.loaderService.show();

    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    const timeout: Promise<void> = new Promise<void>((resolve) => {
      timeoutId = setTimeout(resolve, Constants.ICON_SPRITE_LOAD_TIMEOUT_MS);
    });

    void Promise.race([this.loadSprite(), timeout]).then(() => {
      clearTimeout(timeoutId);
      this.loaderService.hide();
    });
  }

  private loadSprite(): Promise<unknown> {
    return fetch(ICON_SPRITE_URL)
      .then((response: Response) => response.blob())
      .catch(() => undefined);
  }
}

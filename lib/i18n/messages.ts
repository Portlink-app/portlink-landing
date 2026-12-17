/** Static per-locale catalogue loader so Next.js and Netlify trace every Hub JSON file cleanly. */
import { DEFAULT_LOCALE, isRenderableLocale, type AppLocale } from './locales'
import { EN_OVERRIDES } from './en-overrides'

import en_common from '@/vendor/portlink-l10n/messages/en/common.json'
import en_company from '@/vendor/portlink-l10n/messages/en/company.json'
import en_demos from '@/vendor/portlink-l10n/messages/en/demos.json'
import en_embark from '@/vendor/portlink-l10n/messages/en/embark.json'
import en_home from '@/vendor/portlink-l10n/messages/en/home.json'
import en_meta from '@/vendor/portlink-l10n/messages/en/meta.json'
import en_nav from '@/vendor/portlink-l10n/messages/en/nav.json'
import en_platform from '@/vendor/portlink-l10n/messages/en/platform.json'
import en_wheelhouse from '@/vendor/portlink-l10n/messages/en/wheelhouse.json'
import nb_common from '@/vendor/portlink-l10n/messages/nb/common.json'
import nb_company from '@/vendor/portlink-l10n/messages/nb/company.json'
import nb_demos from '@/vendor/portlink-l10n/messages/nb/demos.json'
import nb_embark from '@/vendor/portlink-l10n/messages/nb/embark.json'
import nb_home from '@/vendor/portlink-l10n/messages/nb/home.json'
import nb_meta from '@/vendor/portlink-l10n/messages/nb/meta.json'
import nb_nav from '@/vendor/portlink-l10n/messages/nb/nav.json'
import nb_platform from '@/vendor/portlink-l10n/messages/nb/platform.json'
import nb_wheelhouse from '@/vendor/portlink-l10n/messages/nb/wheelhouse.json'
import sv_common from '@/vendor/portlink-l10n/messages/sv/common.json'
import sv_company from '@/vendor/portlink-l10n/messages/sv/company.json'
import sv_demos from '@/vendor/portlink-l10n/messages/sv/demos.json'
import sv_embark from '@/vendor/portlink-l10n/messages/sv/embark.json'
import sv_home from '@/vendor/portlink-l10n/messages/sv/home.json'
import sv_meta from '@/vendor/portlink-l10n/messages/sv/meta.json'
import sv_nav from '@/vendor/portlink-l10n/messages/sv/nav.json'
import sv_platform from '@/vendor/portlink-l10n/messages/sv/platform.json'
import sv_wheelhouse from '@/vendor/portlink-l10n/messages/sv/wheelhouse.json'
import da_common from '@/vendor/portlink-l10n/messages/da/common.json'
import da_company from '@/vendor/portlink-l10n/messages/da/company.json'
import da_demos from '@/vendor/portlink-l10n/messages/da/demos.json'
import da_embark from '@/vendor/portlink-l10n/messages/da/embark.json'
import da_home from '@/vendor/portlink-l10n/messages/da/home.json'
import da_meta from '@/vendor/portlink-l10n/messages/da/meta.json'
import da_nav from '@/vendor/portlink-l10n/messages/da/nav.json'
import da_platform from '@/vendor/portlink-l10n/messages/da/platform.json'
import da_wheelhouse from '@/vendor/portlink-l10n/messages/da/wheelhouse.json'
import is_common from '@/vendor/portlink-l10n/messages/is/common.json'
import is_company from '@/vendor/portlink-l10n/messages/is/company.json'
import is_demos from '@/vendor/portlink-l10n/messages/is/demos.json'
import is_embark from '@/vendor/portlink-l10n/messages/is/embark.json'
import is_home from '@/vendor/portlink-l10n/messages/is/home.json'
import is_meta from '@/vendor/portlink-l10n/messages/is/meta.json'
import is_nav from '@/vendor/portlink-l10n/messages/is/nav.json'
import is_platform from '@/vendor/portlink-l10n/messages/is/platform.json'
import is_wheelhouse from '@/vendor/portlink-l10n/messages/is/wheelhouse.json'
import fi_common from '@/vendor/portlink-l10n/messages/fi/common.json'
import fi_company from '@/vendor/portlink-l10n/messages/fi/company.json'
import fi_demos from '@/vendor/portlink-l10n/messages/fi/demos.json'
import fi_embark from '@/vendor/portlink-l10n/messages/fi/embark.json'
import fi_home from '@/vendor/portlink-l10n/messages/fi/home.json'
import fi_meta from '@/vendor/portlink-l10n/messages/fi/meta.json'
import fi_nav from '@/vendor/portlink-l10n/messages/fi/nav.json'
import fi_platform from '@/vendor/portlink-l10n/messages/fi/platform.json'
import fi_wheelhouse from '@/vendor/portlink-l10n/messages/fi/wheelhouse.json'
import de_common from '@/vendor/portlink-l10n/messages/de/common.json'
import de_company from '@/vendor/portlink-l10n/messages/de/company.json'
import de_demos from '@/vendor/portlink-l10n/messages/de/demos.json'
import de_embark from '@/vendor/portlink-l10n/messages/de/embark.json'
import de_home from '@/vendor/portlink-l10n/messages/de/home.json'
import de_meta from '@/vendor/portlink-l10n/messages/de/meta.json'
import de_nav from '@/vendor/portlink-l10n/messages/de/nav.json'
import de_platform from '@/vendor/portlink-l10n/messages/de/platform.json'
import de_wheelhouse from '@/vendor/portlink-l10n/messages/de/wheelhouse.json'
import fr_common from '@/vendor/portlink-l10n/messages/fr/common.json'
import fr_company from '@/vendor/portlink-l10n/messages/fr/company.json'
import fr_demos from '@/vendor/portlink-l10n/messages/fr/demos.json'
import fr_embark from '@/vendor/portlink-l10n/messages/fr/embark.json'
import fr_home from '@/vendor/portlink-l10n/messages/fr/home.json'
import fr_meta from '@/vendor/portlink-l10n/messages/fr/meta.json'
import fr_nav from '@/vendor/portlink-l10n/messages/fr/nav.json'
import fr_platform from '@/vendor/portlink-l10n/messages/fr/platform.json'
import fr_wheelhouse from '@/vendor/portlink-l10n/messages/fr/wheelhouse.json'
import es_common from '@/vendor/portlink-l10n/messages/es/common.json'
import es_company from '@/vendor/portlink-l10n/messages/es/company.json'
import es_demos from '@/vendor/portlink-l10n/messages/es/demos.json'
import es_embark from '@/vendor/portlink-l10n/messages/es/embark.json'
import es_home from '@/vendor/portlink-l10n/messages/es/home.json'
import es_meta from '@/vendor/portlink-l10n/messages/es/meta.json'
import es_nav from '@/vendor/portlink-l10n/messages/es/nav.json'
import es_platform from '@/vendor/portlink-l10n/messages/es/platform.json'
import es_wheelhouse from '@/vendor/portlink-l10n/messages/es/wheelhouse.json'
import it_common from '@/vendor/portlink-l10n/messages/it/common.json'
import it_company from '@/vendor/portlink-l10n/messages/it/company.json'
import it_demos from '@/vendor/portlink-l10n/messages/it/demos.json'
import it_embark from '@/vendor/portlink-l10n/messages/it/embark.json'
import it_home from '@/vendor/portlink-l10n/messages/it/home.json'
import it_meta from '@/vendor/portlink-l10n/messages/it/meta.json'
import it_nav from '@/vendor/portlink-l10n/messages/it/nav.json'
import it_platform from '@/vendor/portlink-l10n/messages/it/platform.json'
import it_wheelhouse from '@/vendor/portlink-l10n/messages/it/wheelhouse.json'
import pt_common from '@/vendor/portlink-l10n/messages/pt/common.json'
import pt_company from '@/vendor/portlink-l10n/messages/pt/company.json'
import pt_demos from '@/vendor/portlink-l10n/messages/pt/demos.json'
import pt_embark from '@/vendor/portlink-l10n/messages/pt/embark.json'
import pt_home from '@/vendor/portlink-l10n/messages/pt/home.json'
import pt_meta from '@/vendor/portlink-l10n/messages/pt/meta.json'
import pt_nav from '@/vendor/portlink-l10n/messages/pt/nav.json'
import pt_platform from '@/vendor/portlink-l10n/messages/pt/platform.json'
import pt_wheelhouse from '@/vendor/portlink-l10n/messages/pt/wheelhouse.json'
import nl_common from '@/vendor/portlink-l10n/messages/nl/common.json'
import nl_company from '@/vendor/portlink-l10n/messages/nl/company.json'
import nl_demos from '@/vendor/portlink-l10n/messages/nl/demos.json'
import nl_embark from '@/vendor/portlink-l10n/messages/nl/embark.json'
import nl_home from '@/vendor/portlink-l10n/messages/nl/home.json'
import nl_meta from '@/vendor/portlink-l10n/messages/nl/meta.json'
import nl_nav from '@/vendor/portlink-l10n/messages/nl/nav.json'
import nl_platform from '@/vendor/portlink-l10n/messages/nl/platform.json'
import nl_wheelhouse from '@/vendor/portlink-l10n/messages/nl/wheelhouse.json'
import el_common from '@/vendor/portlink-l10n/messages/el/common.json'
import el_company from '@/vendor/portlink-l10n/messages/el/company.json'
import el_demos from '@/vendor/portlink-l10n/messages/el/demos.json'
import el_embark from '@/vendor/portlink-l10n/messages/el/embark.json'
import el_home from '@/vendor/portlink-l10n/messages/el/home.json'
import el_meta from '@/vendor/portlink-l10n/messages/el/meta.json'
import el_nav from '@/vendor/portlink-l10n/messages/el/nav.json'
import el_platform from '@/vendor/portlink-l10n/messages/el/platform.json'
import el_wheelhouse from '@/vendor/portlink-l10n/messages/el/wheelhouse.json'
import pl_common from '@/vendor/portlink-l10n/messages/pl/common.json'
import pl_company from '@/vendor/portlink-l10n/messages/pl/company.json'
import pl_demos from '@/vendor/portlink-l10n/messages/pl/demos.json'
import pl_embark from '@/vendor/portlink-l10n/messages/pl/embark.json'
import pl_home from '@/vendor/portlink-l10n/messages/pl/home.json'
import pl_meta from '@/vendor/portlink-l10n/messages/pl/meta.json'
import pl_nav from '@/vendor/portlink-l10n/messages/pl/nav.json'
import pl_platform from '@/vendor/portlink-l10n/messages/pl/platform.json'
import pl_wheelhouse from '@/vendor/portlink-l10n/messages/pl/wheelhouse.json'
import hr_common from '@/vendor/portlink-l10n/messages/hr/common.json'
import hr_company from '@/vendor/portlink-l10n/messages/hr/company.json'
import hr_demos from '@/vendor/portlink-l10n/messages/hr/demos.json'
import hr_embark from '@/vendor/portlink-l10n/messages/hr/embark.json'
import hr_home from '@/vendor/portlink-l10n/messages/hr/home.json'
import hr_meta from '@/vendor/portlink-l10n/messages/hr/meta.json'
import hr_nav from '@/vendor/portlink-l10n/messages/hr/nav.json'
import hr_platform from '@/vendor/portlink-l10n/messages/hr/platform.json'
import hr_wheelhouse from '@/vendor/portlink-l10n/messages/hr/wheelhouse.json'
import tr_common from '@/vendor/portlink-l10n/messages/tr/common.json'
import tr_company from '@/vendor/portlink-l10n/messages/tr/company.json'
import tr_demos from '@/vendor/portlink-l10n/messages/tr/demos.json'
import tr_embark from '@/vendor/portlink-l10n/messages/tr/embark.json'
import tr_home from '@/vendor/portlink-l10n/messages/tr/home.json'
import tr_meta from '@/vendor/portlink-l10n/messages/tr/meta.json'
import tr_nav from '@/vendor/portlink-l10n/messages/tr/nav.json'
import tr_platform from '@/vendor/portlink-l10n/messages/tr/platform.json'
import tr_wheelhouse from '@/vendor/portlink-l10n/messages/tr/wheelhouse.json'
import uk_common from '@/vendor/portlink-l10n/messages/uk/common.json'
import uk_company from '@/vendor/portlink-l10n/messages/uk/company.json'
import uk_demos from '@/vendor/portlink-l10n/messages/uk/demos.json'
import uk_embark from '@/vendor/portlink-l10n/messages/uk/embark.json'
import uk_home from '@/vendor/portlink-l10n/messages/uk/home.json'
import uk_meta from '@/vendor/portlink-l10n/messages/uk/meta.json'
import uk_nav from '@/vendor/portlink-l10n/messages/uk/nav.json'
import uk_platform from '@/vendor/portlink-l10n/messages/uk/platform.json'
import uk_wheelhouse from '@/vendor/portlink-l10n/messages/uk/wheelhouse.json'
import ar_common from '@/vendor/portlink-l10n/messages/ar/common.json'
import ar_company from '@/vendor/portlink-l10n/messages/ar/company.json'
import ar_demos from '@/vendor/portlink-l10n/messages/ar/demos.json'
import ar_embark from '@/vendor/portlink-l10n/messages/ar/embark.json'
import ar_home from '@/vendor/portlink-l10n/messages/ar/home.json'
import ar_meta from '@/vendor/portlink-l10n/messages/ar/meta.json'
import ar_nav from '@/vendor/portlink-l10n/messages/ar/nav.json'
import ar_platform from '@/vendor/portlink-l10n/messages/ar/platform.json'
import ar_wheelhouse from '@/vendor/portlink-l10n/messages/ar/wheelhouse.json'
import zh_Hans_common from '@/vendor/portlink-l10n/messages/zh-Hans/common.json'
import zh_Hans_company from '@/vendor/portlink-l10n/messages/zh-Hans/company.json'
import zh_Hans_demos from '@/vendor/portlink-l10n/messages/zh-Hans/demos.json'
import zh_Hans_embark from '@/vendor/portlink-l10n/messages/zh-Hans/embark.json'
import zh_Hans_home from '@/vendor/portlink-l10n/messages/zh-Hans/home.json'
import zh_Hans_meta from '@/vendor/portlink-l10n/messages/zh-Hans/meta.json'
import zh_Hans_nav from '@/vendor/portlink-l10n/messages/zh-Hans/nav.json'
import zh_Hans_platform from '@/vendor/portlink-l10n/messages/zh-Hans/platform.json'
import zh_Hans_wheelhouse from '@/vendor/portlink-l10n/messages/zh-Hans/wheelhouse.json'
import zh_Hant_common from '@/vendor/portlink-l10n/messages/zh-Hant/common.json'
import zh_Hant_company from '@/vendor/portlink-l10n/messages/zh-Hant/company.json'
import zh_Hant_demos from '@/vendor/portlink-l10n/messages/zh-Hant/demos.json'
import zh_Hant_embark from '@/vendor/portlink-l10n/messages/zh-Hant/embark.json'
import zh_Hant_home from '@/vendor/portlink-l10n/messages/zh-Hant/home.json'
import zh_Hant_meta from '@/vendor/portlink-l10n/messages/zh-Hant/meta.json'
import zh_Hant_nav from '@/vendor/portlink-l10n/messages/zh-Hant/nav.json'
import zh_Hant_platform from '@/vendor/portlink-l10n/messages/zh-Hant/platform.json'
import zh_Hant_wheelhouse from '@/vendor/portlink-l10n/messages/zh-Hant/wheelhouse.json'
import ja_common from '@/vendor/portlink-l10n/messages/ja/common.json'
import ja_company from '@/vendor/portlink-l10n/messages/ja/company.json'
import ja_demos from '@/vendor/portlink-l10n/messages/ja/demos.json'
import ja_embark from '@/vendor/portlink-l10n/messages/ja/embark.json'
import ja_home from '@/vendor/portlink-l10n/messages/ja/home.json'
import ja_meta from '@/vendor/portlink-l10n/messages/ja/meta.json'
import ja_nav from '@/vendor/portlink-l10n/messages/ja/nav.json'
import ja_platform from '@/vendor/portlink-l10n/messages/ja/platform.json'
import ja_wheelhouse from '@/vendor/portlink-l10n/messages/ja/wheelhouse.json'
import ko_common from '@/vendor/portlink-l10n/messages/ko/common.json'
import ko_company from '@/vendor/portlink-l10n/messages/ko/company.json'
import ko_demos from '@/vendor/portlink-l10n/messages/ko/demos.json'
import ko_embark from '@/vendor/portlink-l10n/messages/ko/embark.json'
import ko_home from '@/vendor/portlink-l10n/messages/ko/home.json'
import ko_meta from '@/vendor/portlink-l10n/messages/ko/meta.json'
import ko_nav from '@/vendor/portlink-l10n/messages/ko/nav.json'
import ko_platform from '@/vendor/portlink-l10n/messages/ko/platform.json'
import ko_wheelhouse from '@/vendor/portlink-l10n/messages/ko/wheelhouse.json'
import hi_common from '@/vendor/portlink-l10n/messages/hi/common.json'
import hi_company from '@/vendor/portlink-l10n/messages/hi/company.json'
import hi_demos from '@/vendor/portlink-l10n/messages/hi/demos.json'
import hi_embark from '@/vendor/portlink-l10n/messages/hi/embark.json'
import hi_home from '@/vendor/portlink-l10n/messages/hi/home.json'
import hi_meta from '@/vendor/portlink-l10n/messages/hi/meta.json'
import hi_nav from '@/vendor/portlink-l10n/messages/hi/nav.json'
import hi_platform from '@/vendor/portlink-l10n/messages/hi/platform.json'
import hi_wheelhouse from '@/vendor/portlink-l10n/messages/hi/wheelhouse.json'
import id_common from '@/vendor/portlink-l10n/messages/id/common.json'
import id_company from '@/vendor/portlink-l10n/messages/id/company.json'
import id_demos from '@/vendor/portlink-l10n/messages/id/demos.json'
import id_embark from '@/vendor/portlink-l10n/messages/id/embark.json'
import id_home from '@/vendor/portlink-l10n/messages/id/home.json'
import id_meta from '@/vendor/portlink-l10n/messages/id/meta.json'
import id_nav from '@/vendor/portlink-l10n/messages/id/nav.json'
import id_platform from '@/vendor/portlink-l10n/messages/id/platform.json'
import id_wheelhouse from '@/vendor/portlink-l10n/messages/id/wheelhouse.json'
import fil_common from '@/vendor/portlink-l10n/messages/fil/common.json'
import fil_company from '@/vendor/portlink-l10n/messages/fil/company.json'
import fil_demos from '@/vendor/portlink-l10n/messages/fil/demos.json'
import fil_embark from '@/vendor/portlink-l10n/messages/fil/embark.json'
import fil_home from '@/vendor/portlink-l10n/messages/fil/home.json'
import fil_meta from '@/vendor/portlink-l10n/messages/fil/meta.json'
import fil_nav from '@/vendor/portlink-l10n/messages/fil/nav.json'
import fil_platform from '@/vendor/portlink-l10n/messages/fil/platform.json'
import fil_wheelhouse from '@/vendor/portlink-l10n/messages/fil/wheelhouse.json'
import en_XA_common from '@/vendor/portlink-l10n/messages/en-XA/common.json'
import en_XA_company from '@/vendor/portlink-l10n/messages/en-XA/company.json'
import en_XA_demos from '@/vendor/portlink-l10n/messages/en-XA/demos.json'
import en_XA_embark from '@/vendor/portlink-l10n/messages/en-XA/embark.json'
import en_XA_home from '@/vendor/portlink-l10n/messages/en-XA/home.json'
import en_XA_meta from '@/vendor/portlink-l10n/messages/en-XA/meta.json'
import en_XA_nav from '@/vendor/portlink-l10n/messages/en-XA/nav.json'
import en_XA_platform from '@/vendor/portlink-l10n/messages/en-XA/platform.json'
import en_XA_wheelhouse from '@/vendor/portlink-l10n/messages/en-XA/wheelhouse.json'
import ar_XB_common from '@/vendor/portlink-l10n/messages/ar-XB/common.json'
import ar_XB_company from '@/vendor/portlink-l10n/messages/ar-XB/company.json'
import ar_XB_demos from '@/vendor/portlink-l10n/messages/ar-XB/demos.json'
import ar_XB_embark from '@/vendor/portlink-l10n/messages/ar-XB/embark.json'
import ar_XB_home from '@/vendor/portlink-l10n/messages/ar-XB/home.json'
import ar_XB_meta from '@/vendor/portlink-l10n/messages/ar-XB/meta.json'
import ar_XB_nav from '@/vendor/portlink-l10n/messages/ar-XB/nav.json'
import ar_XB_platform from '@/vendor/portlink-l10n/messages/ar-XB/platform.json'
import ar_XB_wheelhouse from '@/vendor/portlink-l10n/messages/ar-XB/wheelhouse.json'

export type MessageNamespace = 'common' | 'company' | 'demos' | 'embark' | 'home' | 'meta' | 'nav' | 'platform' | 'wheelhouse'
export type LocaleMessages = Record<MessageNamespace, Record<string, string>>

const EN_MERGED: LocaleMessages = {
  common: { ...en_common, ...EN_OVERRIDES.common },
  company: { ...en_company, ...EN_OVERRIDES.company },
  demos: { ...en_demos, ...EN_OVERRIDES.demos },
  embark: { ...en_embark, ...EN_OVERRIDES.embark },
  home: { ...en_home, ...EN_OVERRIDES.home },
  meta: { ...en_meta, ...EN_OVERRIDES.meta },
  nav: { ...en_nav, ...EN_OVERRIDES.nav },
  platform: { ...en_platform, ...EN_OVERRIDES.platform },
  wheelhouse: { ...en_wheelhouse, ...EN_OVERRIDES.wheelhouse },
}

const CATALOGUES: Record<string, LocaleMessages> = {
  'en': EN_MERGED,
  'nb': { common: nb_common, company: nb_company, demos: nb_demos, embark: nb_embark, home: nb_home, meta: nb_meta, nav: nb_nav, platform: nb_platform, wheelhouse: nb_wheelhouse },
  'sv': { common: sv_common, company: sv_company, demos: sv_demos, embark: sv_embark, home: sv_home, meta: sv_meta, nav: sv_nav, platform: sv_platform, wheelhouse: sv_wheelhouse },
  'da': { common: da_common, company: da_company, demos: da_demos, embark: da_embark, home: da_home, meta: da_meta, nav: da_nav, platform: da_platform, wheelhouse: da_wheelhouse },
  'is': { common: is_common, company: is_company, demos: is_demos, embark: is_embark, home: is_home, meta: is_meta, nav: is_nav, platform: is_platform, wheelhouse: is_wheelhouse },
  'fi': { common: fi_common, company: fi_company, demos: fi_demos, embark: fi_embark, home: fi_home, meta: fi_meta, nav: fi_nav, platform: fi_platform, wheelhouse: fi_wheelhouse },
  'de': { common: de_common, company: de_company, demos: de_demos, embark: de_embark, home: de_home, meta: de_meta, nav: de_nav, platform: de_platform, wheelhouse: de_wheelhouse },
  'fr': { common: fr_common, company: fr_company, demos: fr_demos, embark: fr_embark, home: fr_home, meta: fr_meta, nav: fr_nav, platform: fr_platform, wheelhouse: fr_wheelhouse },
  'es': { common: es_common, company: es_company, demos: es_demos, embark: es_embark, home: es_home, meta: es_meta, nav: es_nav, platform: es_platform, wheelhouse: es_wheelhouse },
  'it': { common: it_common, company: it_company, demos: it_demos, embark: it_embark, home: it_home, meta: it_meta, nav: it_nav, platform: it_platform, wheelhouse: it_wheelhouse },
  'pt': { common: pt_common, company: pt_company, demos: pt_demos, embark: pt_embark, home: pt_home, meta: pt_meta, nav: pt_nav, platform: pt_platform, wheelhouse: pt_wheelhouse },
  'nl': { common: nl_common, company: nl_company, demos: nl_demos, embark: nl_embark, home: nl_home, meta: nl_meta, nav: nl_nav, platform: nl_platform, wheelhouse: nl_wheelhouse },
  'el': { common: el_common, company: el_company, demos: el_demos, embark: el_embark, home: el_home, meta: el_meta, nav: el_nav, platform: el_platform, wheelhouse: el_wheelhouse },
  'pl': { common: pl_common, company: pl_company, demos: pl_demos, embark: pl_embark, home: pl_home, meta: pl_meta, nav: pl_nav, platform: pl_platform, wheelhouse: pl_wheelhouse },
  'hr': { common: hr_common, company: hr_company, demos: hr_demos, embark: hr_embark, home: hr_home, meta: hr_meta, nav: hr_nav, platform: hr_platform, wheelhouse: hr_wheelhouse },
  'tr': { common: tr_common, company: tr_company, demos: tr_demos, embark: tr_embark, home: tr_home, meta: tr_meta, nav: tr_nav, platform: tr_platform, wheelhouse: tr_wheelhouse },
  'uk': { common: uk_common, company: uk_company, demos: uk_demos, embark: uk_embark, home: uk_home, meta: uk_meta, nav: uk_nav, platform: uk_platform, wheelhouse: uk_wheelhouse },
  'ar': { common: ar_common, company: ar_company, demos: ar_demos, embark: ar_embark, home: ar_home, meta: ar_meta, nav: ar_nav, platform: ar_platform, wheelhouse: ar_wheelhouse },
  'zh-Hans': { common: zh_Hans_common, company: zh_Hans_company, demos: zh_Hans_demos, embark: zh_Hans_embark, home: zh_Hans_home, meta: zh_Hans_meta, nav: zh_Hans_nav, platform: zh_Hans_platform, wheelhouse: zh_Hans_wheelhouse },
  'zh-Hant': { common: zh_Hant_common, company: zh_Hant_company, demos: zh_Hant_demos, embark: zh_Hant_embark, home: zh_Hant_home, meta: zh_Hant_meta, nav: zh_Hant_nav, platform: zh_Hant_platform, wheelhouse: zh_Hant_wheelhouse },
  'ja': { common: ja_common, company: ja_company, demos: ja_demos, embark: ja_embark, home: ja_home, meta: ja_meta, nav: ja_nav, platform: ja_platform, wheelhouse: ja_wheelhouse },
  'ko': { common: ko_common, company: ko_company, demos: ko_demos, embark: ko_embark, home: ko_home, meta: ko_meta, nav: ko_nav, platform: ko_platform, wheelhouse: ko_wheelhouse },
  'hi': { common: hi_common, company: hi_company, demos: hi_demos, embark: hi_embark, home: hi_home, meta: hi_meta, nav: hi_nav, platform: hi_platform, wheelhouse: hi_wheelhouse },
  'id': { common: id_common, company: id_company, demos: id_demos, embark: id_embark, home: id_home, meta: id_meta, nav: id_nav, platform: id_platform, wheelhouse: id_wheelhouse },
  'fil': { common: fil_common, company: fil_company, demos: fil_demos, embark: fil_embark, home: fil_home, meta: fil_meta, nav: fil_nav, platform: fil_platform, wheelhouse: fil_wheelhouse },
  'en-XA': { common: en_XA_common, company: en_XA_company, demos: en_XA_demos, embark: en_XA_embark, home: en_XA_home, meta: en_XA_meta, nav: en_XA_nav, platform: en_XA_platform, wheelhouse: en_XA_wheelhouse },
  'ar-XB': { common: ar_XB_common, company: ar_XB_company, demos: ar_XB_demos, embark: ar_XB_embark, home: ar_XB_home, meta: ar_XB_meta, nav: ar_XB_nav, platform: ar_XB_platform, wheelhouse: ar_XB_wheelhouse },
}

export function getMessages(locale: AppLocale): LocaleMessages {
  if (isRenderableLocale(locale) && CATALOGUES[locale]) {
    return CATALOGUES[locale]
  }
  return CATALOGUES[DEFAULT_LOCALE]
}

/** Subset passed into NextIntlClientProvider so client bundles stay lean. */
export function getClientMessages(locale: AppLocale) {
  const all = getMessages(locale)
  return {
    common: all.common,
    nav: all.nav,
    company: all.company,
    demos: all.demos,
    platform: all.platform,
    embark: all.embark,
    wheelhouse: all.wheelhouse,
  }
}

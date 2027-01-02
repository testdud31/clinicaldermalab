import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      {
        name: 'seo-and-domain-redirect-middleware',
        configureServer(server) {
          server.middlewares.use((req, res, next) => {
            const url = req.url || '';
            const pathname = url.split('?')[0].split('#')[0];
            const search = url.includes('?') ? '?' + url.split('?')[1] : '';

            // 1. Host Domain Redirect
            const rawHost = (req.headers['x-forwarded-host'] as string) || req.headers.host || '';
            const hostname = rawHost.split(',')[0].trim().split(':')[0];
            if (hostname === 'clinicaldermalab.ai.studio' || hostname.endsWith('.clinicaldermalab.ai.studio')) {
              res.writeHead(301, { Location: `https://www.clinicaldermalab.io${req.url || ''}` });
              res.end();
              return;
            }

            // 2. Sitemap.xml serving with 200 OK and proper XML MIME type
            if (pathname === '/sitemap.xml') {
              const sitemapPath = path.resolve(__dirname, 'sitemap.xml');
              if (fs.existsSync(sitemapPath)) {
                res.writeHead(200, {
                  'Content-Type': 'application/xml; charset=UTF-8',
                  'Cache-Control': 'public, max-age=3600',
                });
                res.end(fs.readFileSync(sitemapPath, 'utf8'));
                return;
              }
            }

            // 3. HTTP 301 Redirections for legacy .html paths to clean trailing-slash directories
            const staticMap: Record<string, string> = {
              '/about.html': '/about/',
              '/methodology.html': '/methodology/',
              '/blog.html': '/reviews/',
              '/contact.html': '/contact/',
              '/terms.html': '/terms/',
              '/privacy-policy.html': '/privacy-policy/',
              '/conditions.html': '/conditions/',
              '/treatments.html': '/treatments/',
              '/science-and-ingredients.html': '/science-and-ingredients/',
              '/medical-review-board.html': '/medical-review-board/',
            };

            if (staticMap[pathname]) {
              res.writeHead(301, { Location: staticMap[pathname] + search });
              res.end();
              return;
            }

            const reviewMatch = pathname.match(/^\/([a-z0-9-]+)-review\.html$/);
            if (reviewMatch) {
              res.writeHead(301, { Location: `/reviews/${reviewMatch[1]}/${search}` });
              res.end();
              return;
            }

            next();
          });
        },
        configurePreviewServer(server) {
          server.middlewares.use((req, res, next) => {
            const url = req.url || '';
            const pathname = url.split('?')[0].split('#')[0];
            const search = url.includes('?') ? '?' + url.split('?')[1] : '';

            const rawHost = (req.headers['x-forwarded-host'] as string) || req.headers.host || '';
            const hostname = rawHost.split(',')[0].trim().split(':')[0];
            if (hostname === 'clinicaldermalab.ai.studio' || hostname.endsWith('.clinicaldermalab.ai.studio')) {
              res.writeHead(301, { Location: `https://www.clinicaldermalab.io${req.url || ''}` });
              res.end();
              return;
            }

            if (pathname === '/sitemap.xml') {
              const sitemapPath = path.resolve(__dirname, 'sitemap.xml');
              if (fs.existsSync(sitemapPath)) {
                res.writeHead(200, {
                  'Content-Type': 'application/xml; charset=UTF-8',
                  'Cache-Control': 'public, max-age=3600',
                });
                res.end(fs.readFileSync(sitemapPath, 'utf8'));
                return;
              }
            }

            const staticMap: Record<string, string> = {
              '/about.html': '/about/',
              '/methodology.html': '/methodology/',
              '/blog.html': '/reviews/',
              '/contact.html': '/contact/',
              '/terms.html': '/terms/',
              '/privacy-policy.html': '/privacy-policy/',
              '/conditions.html': '/conditions/',
              '/treatments.html': '/treatments/',
              '/science-and-ingredients.html': '/science-and-ingredients/',
              '/medical-review-board.html': '/medical-review-board/',
            };

            if (staticMap[pathname]) {
              res.writeHead(301, { Location: staticMap[pathname] + search });
              res.end();
              return;
            }

            const reviewMatch = pathname.match(/^\/([a-z0-9-]+)-review\.html$/);
            if (reviewMatch) {
              res.writeHead(301, { Location: `/reviews/${reviewMatch[1]}/${search}` });
              res.end();
              return;
            }

            next();
          });
        },
      },
      react(),
      tailwindcss(),
      {
        name: 'pagespeed-html-optimizer',
        apply: 'build',
        transformIndexHtml: {
          order: 'post',
          handler(html) {
            const minifyInlineCss = (css: string) =>
              css
                .replace(/\/\*[\s\S]*?\*\//g, '')
                .replace(/\s*[\r\n]+\s*/g, '')
                .replace(/\s{2,}/g, ' ')
                .replace(/\s*([{};])\s*/g, '$1')
                .replace(/:\s+/g, ':')
                .replace(/,\s+/g, ',')
                .replace(/;}/g, '}');

            const gtagLazyReplacement = `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-CJ42JELK21');(function(){var l=false;function g(){if(l)return;l=true;var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id=G-CJ42JELK21';document.head.appendChild(s);}window.addEventListener('pointerdown',g,{once:true,passive:true});window.addEventListener('keydown',g,{once:true,passive:true});window.addEventListener('scroll',g,{once:true,passive:true});window.addEventListener('load',function(){if('requestIdleCallback' in window){requestIdleCallback(function(){setTimeout(g,1500);},{timeout:3500});}else{setTimeout(g,2500);}});})();</script>`;

            let out = html.replace(
              /<script\s+async\s+src="https:\/\/www\.googletagmanager\.com\/gtag\/js\?id=G-CJ42JELK21"\s*><\/script>\s*<script>\s*window\.dataLayer\s*=\s*window\.dataLayer\s*\|\|\s*\[\];\s*function\s+gtag\(\)\{dataLayer\.push\(arguments\);\}\s*gtag\('js',\s*new Date\(\)\);\s*gtag\('config',\s*'G-CJ42JELK21'\);\s*<\/script>/gi,
              gtagLazyReplacement
            );

            const parts = out.split(/(<(?:script|style|pre|textarea|noscript)\b[^>]*>[\s\S]*?<\/(?:script|style|pre|textarea|noscript)>)/gi);
            return parts
              .map((part, idx) => {
                if (idx % 2 === 1) {
                  if (/^<style\b/i.test(part)) {
                    return part.replace(/^(<style\b[^>]*>)([\s\S]*?)(<\/style>)$/i, (_, open, css, close) => open + minifyInlineCss(css) + close);
                  }
                  return part;
                }
                return part
                  .replace(/<!--(?!\s*\[if\b)[\s\S]*?-->/g, '')
                  .replace(/<link\s+rel="preload"\s+href="\/clinical-framework\.css"\s+as="style"\s*\/?>\s*/gi, '')
                  .replace(/<link\s+rel="stylesheet"\s+href="(\/skin-conditions\.css|\/clinical-framework\.css)"\s*\/?>/gi, '<link rel="stylesheet" href="$1" media="print" onload="this.media=\'all\'" /><noscript><link rel="stylesheet" href="$1" /></noscript>')
                  .replace(/<script\s+src="\/js\/seo-enhancer\.js"\s*><\/script>/gi, '<script defer src="/js/seo-enhancer.js"></script>')
                  .replace(/^[ \t]+/gm, '')
                  .replace(/\n{2,}/g, '\n');
              })
              .join('');
          },
        },
      },
      {
        name: 'fetch-descriptor-polyfill',
        transformIndexHtml: {
          order: 'post',
          handler(html) {
            if (html.includes('__cdlFetchShim')) return html;
            const shim = `<script>/*__cdlFetchShim*/(function(){try{var a=typeof window.fetch==='function'?window.fetch.bind(window):window.fetch;var w=function(o){if(!o)return;try{var d=Object.getOwnPropertyDescriptor(o,'fetch');if(!d||d.configurable){Object.defineProperty(o,'fetch',{configurable:true,enumerable:true,get:function(){return a;},set:function(v){a=v;}});}}catch(e){}};w(window);if(typeof Window!=='undefined')w(Window.prototype);if(typeof globalThis!=='undefined'&&globalThis!==window)w(globalThis);}catch(e){}var s=function(e){var m=(e&&e.message)||(e&&e.reason&&e.reason.message)||'';if(typeof m==='string'&&m.indexOf('fetch')!==-1){if(e.preventDefault)e.preventDefault();if(e.stopImmediatePropagation)e.stopImmediatePropagation();return true;}};window.addEventListener('error',s,true);window.addEventListener('unhandledrejection',s,true);})();</script>`;
            return html.replace(/<head([^>]*)>/i, `<head$1>${shim}`);
          },
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      rollupOptions: {
        input: {
          'main': path.resolve(__dirname, 'index.html'),
          'blog': path.resolve(__dirname, 'blog.html'),
          'reviewsDir': path.resolve(__dirname, 'reviews/index.html'),
          'aboutDir': path.resolve(__dirname, 'about/index.html'),
          'about': path.resolve(__dirname, 'about.html'),
          'contactDir': path.resolve(__dirname, 'contact/index.html'),
          'contact': path.resolve(__dirname, 'contact.html'),
          'privacyDir': path.resolve(__dirname, 'privacy-policy/index.html'),
          'privacy': path.resolve(__dirname, 'privacy-policy.html'),
          'termsDir': path.resolve(__dirname, 'terms/index.html'),
          'terms': path.resolve(__dirname, 'terms.html'),
          'methodologyDir': path.resolve(__dirname, 'methodology/index.html'),
          'methodology': path.resolve(__dirname, 'methodology.html'),
          'treatmentsDir': path.resolve(__dirname, 'treatments/index.html'),
          'treatments': path.resolve(__dirname, 'treatments.html'),
          'conditionsDir': path.resolve(__dirname, 'conditions/index.html'),
          'conditions': path.resolve(__dirname, 'conditions.html'),
          'scienceIngredientsDir': path.resolve(__dirname, 'science-and-ingredients/index.html'),
          'scienceIngredients': path.resolve(__dirname, 'science-and-ingredients.html'),
          'medicalReviewBoardDir': path.resolve(__dirname, 'medical-review-board/index.html'),
          'medicalReviewBoard': path.resolve(__dirname, 'medical-review-board.html'),
          'notFound': path.resolve(__dirname, '404.html'),
          'BeautyByEarthSelfTannerLotionDir': path.resolve(__dirname, 'reviews/beauty-by-earth-self-tanner-lotion/index.html'),
          'BeautyByEarthSelfTannerLotionStub': path.resolve(__dirname, 'beauty-by-earth-self-tanner-lotion-review.html'),
          'Beekman1802AdvancedBetterAgingCreamDir': path.resolve(__dirname, 'reviews/beekman-1802-advanced-better-aging-cream/index.html'),
          'Beekman1802AdvancedBetterAgingCreamStub': path.resolve(__dirname, 'beekman-1802-advanced-better-aging-cream-review.html'),
          'Beekman1802BloomCreamMoisturizerDir': path.resolve(__dirname, 'reviews/beekman-1802-bloom-cream-moisturizer/index.html'),
          'Beekman1802BloomCreamMoisturizerStub': path.resolve(__dirname, 'beekman-1802-bloom-cream-moisturizer-review.html'),
          'CetaphilExtraGentleDailyScrubDir': path.resolve(__dirname, 'reviews/cetaphil-extra-gentle-daily-scrub/index.html'),
          'CetaphilExtraGentleDailyScrubStub': path.resolve(__dirname, 'cetaphil-extra-gentle-daily-scrub-review.html'),
          'ColorescienceTotalProtectionFaceShieldFlexSpf50Dir': path.resolve(__dirname, 'reviews/colorescience-total-protection-face-shield-flex-spf-50/index.html'),
          'ColorescienceTotalProtectionFaceShieldFlexSpf50Stub': path.resolve(__dirname, 'colorescience-total-protection-face-shield-flex-spf-50-review.html'),
          'ElemisDynamicResurfacingFacialPadsDir': path.resolve(__dirname, 'reviews/elemis-dynamic-resurfacing-facial-pads/index.html'),
          'ElemisDynamicResurfacingFacialPadsStub': path.resolve(__dirname, 'elemis-dynamic-resurfacing-facial-pads-review.html'),
          'ElemisProCollagenCleansingBalmDir': path.resolve(__dirname, 'reviews/elemis-pro-collagen-cleansing-balm/index.html'),
          'ElemisProCollagenCleansingBalmStub': path.resolve(__dirname, 'elemis-pro-collagen-cleansing-balm-review.html'),
          'ElemisProCollagenEyeReviveMaskDir': path.resolve(__dirname, 'reviews/elemis-pro-collagen-eye-revive-mask/index.html'),
          'ElemisProCollagenEyeReviveMaskStub': path.resolve(__dirname, 'elemis-pro-collagen-eye-revive-mask-review.html'),
          'ElemisProCollagenMarineCreamSpf30Dir': path.resolve(__dirname, 'reviews/elemis-pro-collagen-marine-cream-spf-30/index.html'),
          'ElemisProCollagenMarineCreamSpf30Stub': path.resolve(__dirname, 'elemis-pro-collagen-marine-cream-spf-30-review.html'),
          'ElemisSuperfoodMidnightFacialDir': path.resolve(__dirname, 'reviews/elemis-superfood-midnight-facial/index.html'),
          'ElemisSuperfoodMidnightFacialStub': path.resolve(__dirname, 'elemis-superfood-midnight-facial-review.html'),
          'EltamdAmRestoreFaceMoisturizerDir': path.resolve(__dirname, 'reviews/eltamd-am-restore-face-moisturizer/index.html'),
          'EltamdAmRestoreFaceMoisturizerStub': path.resolve(__dirname, 'eltamd-am-restore-face-moisturizer-review.html'),
          'FlakesAntiDandruffShampooAndConditionerSetDir': path.resolve(__dirname, 'reviews/flakes-anti-dandruff-shampoo-and-conditioner-set/index.html'),
          'FlakesAntiDandruffShampooAndConditionerSetStub': path.resolve(__dirname, 'flakes-anti-dandruff-shampoo-and-conditioner-set-review.html'),
          'KiehlsUltraFacialCreamDir': path.resolve(__dirname, 'reviews/kiehls-ultra-facial-cream/index.html'),
          'KiehlsUltraFacialCreamStub': path.resolve(__dirname, 'kiehls-ultra-facial-cream-review.html'),
          'LaRochePosayTolerianeDoubleRepairDir': path.resolve(__dirname, 'reviews/la-roche-posay-toleriane-double-repair/index.html'),
          'LaRochePosayTolerianeDoubleRepairStub': path.resolve(__dirname, 'la-roche-posay-toleriane-double-repair-review.html'),
          'ObagiProfessionalCSerumDir': path.resolve(__dirname, 'reviews/obagi-professional-c-serum/index.html'),
          'ObagiProfessionalCSerumStub': path.resolve(__dirname, 'obagi-professional-c-serum-review.html'),
          'PalmersCocoaButterStretchMarkKitDir': path.resolve(__dirname, 'reviews/palmers-cocoa-butter-stretch-mark-kit/index.html'),
          'PalmersCocoaButterStretchMarkKitStub': path.resolve(__dirname, 'palmers-cocoa-butter-stretch-mark-kit-review.html'),
          'PaulMitchellTeaTreeHairAndBodyMoisturizerDir': path.resolve(__dirname, 'reviews/paul-mitchell-tea-tree-hair-and-body-moisturizer/index.html'),
          'PaulMitchellTeaTreeHairAndBodyMoisturizerStub': path.resolve(__dirname, 'paul-mitchell-tea-tree-hair-and-body-moisturizer-review.html'),
          'TheBaldBrothersScalpMoisturizerDir': path.resolve(__dirname, 'reviews/the-bald-brothers-scalp-moisturizer/index.html'),
          'TheBaldBrothersScalpMoisturizerStub': path.resolve(__dirname, 'the-bald-brothers-scalp-moisturizer-review.html'),
          'TheBaldBrothersSpf50InvisibleSunscreenGelDir': path.resolve(__dirname, 'reviews/the-bald-brothers-spf-50-invisible-sunscreen-gel/index.html'),
          'TheBaldBrothersSpf50InvisibleSunscreenGelStub': path.resolve(__dirname, 'the-bald-brothers-spf-50-invisible-sunscreen-gel-review.html'),
          'UvClearSunscreenDir': path.resolve(__dirname, 'reviews/uv-clear-sunscreen/index.html'),
          'UvClearSunscreenStub': path.resolve(__dirname, 'uv-clear-sunscreen-review.html'),
          'YouthToThePeopleAdaptogenSkinRepairingPeptideCreamDir': path.resolve(__dirname, 'reviews/youth-to-the-people-adaptogen-skin-repairing-peptide-cream/index.html'),
          'YouthToThePeopleAdaptogenSkinRepairingPeptideCreamStub': path.resolve(__dirname, 'youth-to-the-people-adaptogen-skin-repairing-peptide-cream-review.html'),
          'YouthToThePeopleSuperberryHydrateGlowDreamMaskDir': path.resolve(__dirname, 'reviews/youth-to-the-people-superberry-hydrate-glow-dream-mask/index.html'),
          'YouthToThePeopleSuperberryHydrateGlowDreamMaskStub': path.resolve(__dirname, 'youth-to-the-people-superberry-hydrate-glow-dream-mask-review.html'),
          'YouthToThePeopleSuperfoodAirWhipMoistureCreamDir': path.resolve(__dirname, 'reviews/youth-to-the-people-superfood-air-whip-moisture-cream/index.html'),
          'YouthToThePeopleSuperfoodAirWhipMoistureCreamStub': path.resolve(__dirname, 'youth-to-the-people-superfood-air-whip-moisture-cream-review.html'),
          'YouthToThePeopleSupershroomFacialCleanserDir': path.resolve(__dirname, 'reviews/youth-to-the-people-supershroom-facial-cleanser/index.html'),
          'YouthToThePeopleSupershroomFacialCleanserStub': path.resolve(__dirname, 'youth-to-the-people-supershroom-facial-cleanser-review.html'),
          'ColorChangingFoundationMatureSkinDir': path.resolve(__dirname, 'reviews/color-changing-foundation-for-mature-skin/index.html'),
          'ColorChangingFoundationMatureSkinStub': path.resolve(__dirname, 'color-changing-foundation-for-mature-skin-review.html'),
          'AlastinHydraTintSpf36Dir': path.resolve(__dirname, 'reviews/alastin-hydratint-pro-mineral-sunscreen-spf-36/index.html'),
          'AlastinHydraTintSpf36Stub': path.resolve(__dirname, 'alastin-hydratint-pro-mineral-sunscreen-spf-36-review.html'),
          'JiyuKoreanTonerPadsDir': path.resolve(__dirname, 'reviews/jiyu-korean-snail-mucin-toner-pads/index.html'),
          'JiyuKoreanTonerPadsStub': path.resolve(__dirname, 'jiyu-korean-snail-mucin-toner-pads-review.html'),
          'McestnaKoreanTonerPadsDir': path.resolve(__dirname, 'reviews/mcestna-korean-pdrn-collagen-toner-pads/index.html'),
          'McestnaKoreanTonerPadsStub': path.resolve(__dirname, 'mcestna-korean-pdrn-collagen-toner-pads-review.html'),
          'HearthHomesteadTallowLavenderDir': path.resolve(__dirname, 'reviews/hearth-and-homestead-whipped-beef-tallow-lavender/index.html'),
          'HearthHomesteadTallowLavenderStub': path.resolve(__dirname, 'hearth-and-homestead-whipped-beef-tallow-lavender-review.html'),
          'OrganicBeefTallowHoneyBalmDir': path.resolve(__dirname, 'reviews/organic-beef-tallow-honey-balm/index.html'),
          'OrganicBeefTallowHoneyBalmStub': path.resolve(__dirname, 'organic-beef-tallow-honey-balm-review.html'),
          'MareePurpleHairMaskDir': path.resolve(__dirname, 'reviews/maree-purple-deep-conditioning-hair-mask/index.html'),
          'MareePurpleHairMaskStub': path.resolve(__dirname, 'maree-purple-deep-conditioning-hair-mask-review.html'),
          'AlfheimLavenderPurpleHairMaskDir': path.resolve(__dirname, 'reviews/alfheim-lavender-purple-hair-mask/index.html'),
          'AlfheimLavenderPurpleHairMaskStub': path.resolve(__dirname, 'alfheim-lavender-purple-hair-mask-review.html'),
          'BloomoraCaffeineEyePatchesDir': path.resolve(__dirname, 'reviews/bloomora-caffeine-under-eye-patches/index.html'),
          'BloomoraCaffeineEyePatchesStub': path.resolve(__dirname, 'bloomora-caffeine-under-eye-patches-review.html'),
          'PercentageSupraRichHyaluronDir': path.resolve(__dirname, 'reviews/percentage-supra-rich-hyaluron-anti-ageing-cream/index.html'),
          'PercentageSupraRichHyaluronStub': path.resolve(__dirname, 'percentage-supra-rich-hyaluron-anti-ageing-cream-review.html'),
          'AlfheimLavenderPurpleShampooConditionerSetDir': path.resolve(__dirname, 'reviews/alfheim-lavender-purple-shampoo-and-conditioner-set/index.html'),
          'AlfheimLavenderPurpleShampooConditionerSetStub': path.resolve(__dirname, 'alfheim-lavender-purple-shampoo-and-conditioner-set-review.html'),
          'LorealProfessionnelPurpleShampooDir': path.resolve(__dirname, 'reviews/loreal-professionnel-purple-shampoo/index.html'),
          'LorealProfessionnelPurpleShampooStub': path.resolve(__dirname, 'loreal-professionnel-purple-shampoo-review.html'),
          'BoldUniqPurpleHairMaskDir': path.resolve(__dirname, 'reviews/bold-uniq-purple-hair-mask/index.html'),
          'BoldUniqPurpleHairMaskStub': path.resolve(__dirname, 'bold-uniq-purple-hair-mask-review.html'),
          'OlaplexNo4pPurpleShampooDir': path.resolve(__dirname, 'reviews/olaplex-no-4p-purple-shampoo/index.html'),
          'OlaplexNo4pPurpleShampooStub': path.resolve(__dirname, 'olaplex-no-4p-purple-shampoo-review.html'),
          'OligoProfessionnelRepairHairMaskDir': path.resolve(__dirname, 'reviews/oligo-professionnel-repair-hair-mask/index.html'),
          'OligoProfessionnelRepairHairMaskStub': path.resolve(__dirname, 'oligo-professionnel-repair-hair-mask-review.html'),
          'OligoProfessionnelBlacklightNourishingShampooDir': path.resolve(__dirname, 'reviews/oligo-professionnel-blacklight-nourishing-shampoo/index.html'),
          'OligoProfessionnelBlacklightNourishingShampooStub': path.resolve(__dirname, 'oligo-professionnel-blacklight-nourishing-shampoo-review.html'),
          'VirtueRestorativeTreatmentMaskDir': path.resolve(__dirname, 'reviews/virtue-restorative-treatment-mask/index.html'),
          'VirtueRestorativeTreatmentMaskStub': path.resolve(__dirname, 'virtue-restorative-treatment-mask-review.html'),
          'VirtueHealingOilDir': path.resolve(__dirname, 'reviews/virtue-healing-oil/index.html'),
          'VirtueHealingOilStub': path.resolve(__dirname, 'virtue-healing-oil-review.html'),
          'NutrafolWomensBalanceDir': path.resolve(__dirname, 'reviews/nutrafol-womens-balance-hair-growth-supplements/index.html'),
          'NutrafolWomensBalanceStub': path.resolve(__dirname, 'nutrafol-womens-balance-hair-growth-supplements-review.html'),
          'KerastaseBlondAbsoluPurpleMaskDir': path.resolve(__dirname, 'reviews/kerastase-blond-absolu-purple-hair-mask/index.html'),
          'KerastaseBlondAbsoluPurpleMaskStub': path.resolve(__dirname, 'kerastase-blond-absolu-purple-hair-mask-review.html'),
          'ShuUemuraUltimateResetHairMaskDir': path.resolve(__dirname, 'reviews/shu-uemura-ultimate-reset-hair-mask/index.html'),
          'ShuUemuraUltimateResetHairMaskStub': path.resolve(__dirname, 'shu-uemura-ultimate-reset-hair-mask-review.html'),
          'GoldieLocksHydratingSignatureConditionerDir': path.resolve(__dirname, 'reviews/goldie-locks-hydrating-signature-conditioner/index.html'),
          'GoldieLocksHydratingSignatureConditionerStub': path.resolve(__dirname, 'goldie-locks-hydrating-signature-conditioner-review.html'),
          'OlaplexWashShineFineHairKitDir': path.resolve(__dirname, 'reviews/olaplex-wash-shine-fine-hair-kit/index.html'),
          'OlaplexWashShineFineHairKitStub': path.resolve(__dirname, 'olaplex-wash-shine-fine-hair-kit-review.html'),
          'PaulasChoice2BhaLiquidExfoliantDir': path.resolve(__dirname, 'reviews/paulas-choice-2-bha-liquid-exfoliant/index.html'),
          'PaulasChoice2BhaLiquidExfoliantStub': path.resolve(__dirname, 'paulas-choice-2-bha-liquid-exfoliant-review.html'),
          'TatchaIndigoOvernightRepairDir': path.resolve(__dirname, 'reviews/tatcha-indigo-overnight-repair/index.html'),
          'TatchaIndigoOvernightRepairStub': path.resolve(__dirname, 'tatcha-indigo-overnight-repair-review.html'),
          'FirstAidBeautyHydrateDepuffEyeCreamDir': path.resolve(__dirname, 'reviews/first-aid-beauty-hydrate-depuff-eye-cream/index.html'),
          'FirstAidBeautyHydrateDepuffEyeCreamStub': path.resolve(__dirname, 'first-aid-beauty-hydrate-depuff-eye-cream-review.html'),
          'WhishCoconutMilkVerbenaExfoliatingFootMaskDir': path.resolve(__dirname, 'reviews/whish-coconut-milk-verbena-exfoliating-foot-mask/index.html'),
          'WhishCoconutMilkVerbenaExfoliatingFootMaskStub': path.resolve(__dirname, 'whish-coconut-milk-verbena-exfoliating-foot-mask-review.html'),
          'JackBlackAllOverWashFaceHairBodyDir': path.resolve(__dirname, 'reviews/jack-black-all-over-wash-face-hair-body/index.html'),
          'JackBlackAllOverWashFaceHairBodyStub': path.resolve(__dirname, 'jack-black-all-over-wash-face-hair-body-review.html'),
          'DrSquatchNaturalBodyWashDir': path.resolve(__dirname, 'reviews/dr-squatch-natural-body-wash/index.html'),
          'DrSquatchNaturalBodyWashStub': path.resolve(__dirname, 'dr-squatch-natural-body-wash-review.html'),
          'IsClinicalCleansingComplexDir': path.resolve(__dirname, 'reviews/is-clinical-cleansing-complex/index.html'),
          'IsClinicalCleansingComplexStub': path.resolve(__dirname, 'is-clinical-cleansing-complex-review.html'),
          'KoridermTimeReverseNeckCreamDir': path.resolve(__dirname, 'reviews/koriderm-time-reverse-neck-cream/index.html'),
          'KoridermTimeReverseNeckCreamStub': path.resolve(__dirname, 'koriderm-time-reverse-neck-cream-review.html'),
          'RevisionNectifirmAdvancedDir': path.resolve(__dirname, 'reviews/revision-skincare-nectifirm-advanced/index.html'),
          'RevisionNectifirmAdvancedStub': path.resolve(__dirname, 'revision-skincare-nectifirm-advanced-review.html'),
          'RCoBleuBlondedDir': path.resolve(__dirname, 'reviews/r-co-bleu-blonded-brightening-masque/index.html'),
          'RCoBleuBlondedStub': path.resolve(__dirname, 'r-co-bleu-blonded-brightening-masque-review.html'),
          'ShuUemuraOvernightSerumDir': path.resolve(__dirname, 'reviews/shu-uemura-ultimate-reset-overnight-serum/index.html'),
          'ShuUemuraOvernightSerumStub': path.resolve(__dirname, 'shu-uemura-ultimate-reset-overnight-serum-review.html'),
          'VirtueOilStylingCreamSetDir': path.resolve(__dirname, 'reviews/virtue-healing-oil-6-in-1-styling-cream-set/index.html'),
          'VirtueOilStylingCreamSetStub': path.resolve(__dirname, 'virtue-healing-oil-6-in-1-styling-cream-set-review.html'),
          'VirtueDamageReverseSerumDir': path.resolve(__dirname, 'reviews/virtue-damage-reverse-serum/index.html'),
          'VirtueDamageReverseSerumStub': path.resolve(__dirname, 'virtue-damage-reverse-serum-review.html'),
          'VirtueFlourishDensityBoosterDir': path.resolve(__dirname, 'reviews/virtue-flourish-density-booster/index.html'),
          'VirtueFlourishDensityBoosterStub': path.resolve(__dirname, 'virtue-flourish-density-booster-review.html'),
          'NutrafolStrandDefenderConditionerDir': path.resolve(__dirname, 'reviews/nutrafol-strand-defender-conditioner/index.html'),
          'NutrafolStrandDefenderConditionerStub': path.resolve(__dirname, 'nutrafol-strand-defender-conditioner-review.html'),
          'DalbaWhiteTruffleSpraySerumDir': path.resolve(__dirname, 'reviews/d-alba-white-truffle-first-spray-serum/index.html'),
          'DalbaWhiteTruffleSpraySerumStub': path.resolve(__dirname, 'd-alba-white-truffle-first-spray-serum-review.html'),
          'FranklyPorePerfectingSetDir': path.resolve(__dirname, 'reviews/frankly-pore-perfecting-set/index.html'),
          'FranklyPorePerfectingSetStub': path.resolve(__dirname, 'frankly-pore-perfecting-set-review.html'),
          'WnpHyaluronicAcidAmpoulesDir': path.resolve(__dirname, 'reviews/wnp-3-hyaluronic-acid-serum-ampoules/index.html'),
          'WnpHyaluronicAcidAmpoulesStub': path.resolve(__dirname, 'wnp-3-hyaluronic-acid-serum-ampoules-review.html'),
          'MeditherapyRetinalSkinBoosterDir': path.resolve(__dirname, 'reviews/meditherapy-retinal-skin-booster-serum/index.html'),
          'MeditherapyRetinalSkinBoosterStub': path.resolve(__dirname, 'meditherapy-retinal-skin-booster-serum-review.html'),
          'NoblePanaceaAbsoluteSerumDir': path.resolve(__dirname, 'reviews/noble-panacea-the-absolute-intense-renewal-serum/index.html'),
          'NoblePanaceaAbsoluteSerumStub': path.resolve(__dirname, 'noble-panacea-the-absolute-intense-renewal-serum-review.html'),
          'ApBeautyRetrinitySerumDir': path.resolve(__dirname, 'reviews/ap-beauty-prime-reserve-retrinity-serum/index.html'),
          'ApBeautyRetrinitySerumStub': path.resolve(__dirname, 'ap-beauty-prime-reserve-retrinity-serum-review.html'),
          'CelimaxRetinalShotDir': path.resolve(__dirname, 'reviews/celimax-the-vita-a-retinal-shot-tightening-booster/index.html'),
          'CelimaxRetinalShotStub': path.resolve(__dirname, 'celimax-the-vita-a-retinal-shot-tightening-booster-review.html'),
          'VtPdrnEssence100Dir': path.resolve(__dirname, 'reviews/vt-cosmetics-pdrn-essence-100/index.html'),
          'VtPdrnEssence100Stub': path.resolve(__dirname, 'vt-cosmetics-pdrn-essence-100-review.html'),
          'EclatRetinolSerumDir': path.resolve(__dirname, 'reviews/eclat-skincare-renewing-retinol-serum/index.html'),
          'EclatRetinolSerumStub': path.resolve(__dirname, 'eclat-skincare-renewing-retinol-serum-review.html'),
          'CellFusionCVitaShotDir': path.resolve(__dirname, 'reviews/cell-fusion-c-toning-c-vita-shot-ampoule/index.html'),
          'CellFusionCVitaShotStub': path.resolve(__dirname, 'cell-fusion-c-toning-c-vita-shot-ampoule-review.html'),
          'LorealLumiLeGlowDir': path.resolve(__dirname, 'reviews/loreal-paris-lumi-le-glow-skin-tint/index.html'),
          'LorealLumiLeGlowStub': path.resolve(__dirname, 'loreal-paris-lumi-le-glow-skin-tint-review.html'),
          'RedkenAcidicGrowFullDir': path.resolve(__dirname, 'reviews/redken-acidic-grow-full-system-scalp-hair-serum/index.html'),
          'RedkenAcidicGrowFullStub': path.resolve(__dirname, 'redken-acidic-grow-full-system-scalp-hair-serum-review.html'),
          'SkinMedicaTnsAdvancedDir': path.resolve(__dirname, 'reviews/skinmedica-tns-advanced-plus-serum/index.html'),
          'SkinMedicaTnsAdvancedStub': path.resolve(__dirname, 'skinmedica-tns-advanced-plus-serum-review.html'),
          'Skin1004HyaluCicaSpfDir': path.resolve(__dirname, 'reviews/skin1004-hyalu-cica-water-fit-sun-serum-uv/index.html'),
          'Skin1004HyaluCicaSpfStub': path.resolve(__dirname, 'skin1004-hyalu-cica-water-fit-sun-serum-uv-review.html'),
        },
      },
    },
    base: process.env.VITE_BASE_URL || process.env.BASE_URL || '/',
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});

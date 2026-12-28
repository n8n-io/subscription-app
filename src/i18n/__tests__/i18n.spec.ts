import { describe, it, expect, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { defineComponent } from 'vue';
import { createI18n, useI18n } from 'vue-i18n';
import messages from '../index';

function createAppI18n() {
	return createI18n({
		locale: 'en',
		fallbackLocale: 'en',
		messages,
		legacy: false,
	});
}

describe('i18n configuration', () => {
	it('initializes with English messages without warnings', () => {
		const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

		try {
			const i18n = createAppI18n();

			expect(i18n.global.locale.value).toBe('en');
			expect(i18n.global.t('subscription.plans.title')).toBe(
				'Self-hosted plans'
			);
			expect(warnSpy).not.toHaveBeenCalled();
		} finally {
			warnSpy.mockRestore();
		}
	});

	it("renders literal {'@'} interpolations in mailto links", () => {
		const i18n = createAppI18n();

		expect(i18n.global.t('subscription.confirmation.message')).toBe(
			'Your plan was successfully upgraded. <a href="mailto:sales@n8n.io">Contact us</a> if you need help.'
		);
		expect(i18n.global.t('management.cta.1')).toContain(
			'href="mailto:sales@n8n.io"'
		);
	});

	it('interpolates {days} and { count } placeholders', () => {
		const i18n = createAppI18n();

		expect(i18n.global.t('management.cancel.success', { days: 14 })).toBe(
			'Your plan was cancelled, but will be available for another 14 days.'
		);
		expect(
			i18n.global.t('features.activeWorkflows.count', { count: 50 })
		).toBe('50 active workflows*');
		expect(
			i18n.global.t('features.activeWorkflows.price', { count: 20 })
		).toBe('€20/month');
	});

	it('renders HTML translations and works with Vue components', () => {
		const i18n = createAppI18n();
		const TestComponent = defineComponent({
			setup() {
				const { t } = useI18n();
				return { copiedLabel: t('generic.copied') };
			},
			template: `
				<div>
					<span class="copied">{{ copiedLabel }}</span>
					<p class="step" v-html="$t('thankYou.nextSteps.step2.description')"></p>
					<div class="faq" v-html="$t('faq.businessPlanSupport.answer')"></div>
				</div>
			`,
		});

		const wrapper = mount(TestComponent, {
			global: {
				plugins: [i18n],
			},
		});

		expect(wrapper.find('.copied').text()).toBe('Copied');

		const stepLink = wrapper.find('.step a');
		expect(stepLink.attributes('href')).toBe(
			'https://docs.n8n.io/license-key/'
		);
		expect(stepLink.text()).toBe('documentation');

		const faqLink = wrapper.find('.faq a');
		expect(faqLink.attributes('href')).toBe('https://community.n8n.io/');
		expect(faqLink.text()).toBe('community forum');
	});
});

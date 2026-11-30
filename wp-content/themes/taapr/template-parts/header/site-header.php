<?php
/**
 * Displays the site header.
 *
 * @package WordPress
 * @subpackage TAA_PR
 * @since TAA | PR 1.0
 */

$wrapper_classes  = 'site-header';
$wrapper_classes .= has_custom_logo() ? ' has-logo' : '';
$wrapper_classes .= ( true === get_theme_mod( 'display_title_and_tagline', true ) ) ? ' has-title-and-tagline' : '';
$wrapper_classes .= has_nav_menu( 'primary' ) ? ' has-menu' : '';

$cta = get_field('contact', 'options');

?>

<nav data-twostep-nav="" data-nav-status="not-active" class="twostep-nav">
    <div data-nav-toggle="close" class="twostep-nav__bg"></div>
    <div class="twostep-nav__wrap">
        <div class="twostep-nav__width">
            <div class="twostep-nav__bar">
                <div class="twostep-nav__back">
                    <!--<div class="twostep-nav__back-bg"></div>-->
                </div>
                <div class="twostep-nav__top">
					<div class="twostep-nav__back-bg"></div>
					<div class="twostep-nav__toggle fake"></div>

					<?php get_template_part( 'template-parts/header/site-branding' ); ?>

					<button data-nav-toggle="toggle" class="twostep-nav__toggle">
                        <div class="twostep-nav__toggle-bar"></div>
                        <div class="twostep-nav__toggle-bar"></div>
                    </button>
                    <!--<div class="twostep-nav__top-line"></div>-->
                </div>
                <div class="twostep-nav__bottom">
                    <div class="twostep-nav__bottom-overflow">
						<div class="twostep-nav__back-bg"></div>
                        <div class="twostep-nav__bottom-inner">
                            <div class="twostep-nav__bottom-row">
                                <div class="twostep-nav__bottom-col">
									<?php get_template_part( 'template-parts/header/site-nav' ); ?>
                                </div>
                            </div>
							<div class="twostep-nav__bottom-row">
                                <div class="twostep-nav__bottom-col twostep-nav__contact">
                                    <div class="twostep-nav__info">
										<div class="twostep-nav__info__title">
											Contact
										</div>
										<ul class="twostep-subnav__ul">

											<li class="twostep-subnav__li">
												<button data-copy-clipboard="" data-copy-email="" aria-label="Copy email to clipboard" class="copy-email-button">
													<div class="copy-email-text__wrap">
														<span data-copy-clipboard-value="" data-copy-clipboard-text="" class="copy-email-text__el"><?php echo esc_html_e($cta['office']['email'], 'taapr'); ?></span>
														<span data-copy-clipboard-text="" class="copy-email-text__el">Click to copy email</span>
														<span data-copy-clipboard-text="" class="copy-email-text__el">Copied to clipboard!</span>
													</div>
												</button>
											</li>
											<?php /* ?>
											<li class="twostep-subnav__li">
												<?php if(isset($cta['office']['email']) && !empty($cta['office']['email'])): ?>
												<a data-underline-link href="mailto:<?php echo esc_html_e($cta['office']['email'], 'taapr'); ?>" target="_blank"><?php echo esc_html_e($cta['office']['email'], 'taapr'); ?></a>
												<?php endif; ?>
											</li><?php */ ?>
											<li class="twostep-subnav__li">
												<?php if(isset($cta['social']['instagram']) && !empty($cta['social']['instagram'])): ?>
												<a data-underline-link href="<?php echo esc_html_e($cta['social']['instagram'], 'taapr'); ?>" target="_blank">instagram</a>
												<?php endif; ?>
											</li>
										</ul>
									</div>
									<div class="twostep-nav__info">
										<div class="twostep-nav__info__title">
											Office
										</div>
										<ul class="twostep-subnav__ul">
											<li class="twostep-subnav__li">
												<?php if(isset($cta['office']['phone']) && !empty($cta['office']['phone'])): ?>
												<a data-underline-link href="tel:<?php echo esc_html_e($cta['office']['phone'], 'taapr'); ?>" target="_blank"><?php echo esc_html_e($cta['office']['phone'], 'taapr'); ?></a>
												<?php endif; ?>
											</li>
										</ul>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</nav>

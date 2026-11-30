<?php
/**
 * Displays the footer widget area.
 *
 * @package WordPress
 * @subpackage TAA_PR
 * @since TAA | PR 1.0
 */

?>
<section class="default-section">
	<div class="section-wrapper">
        <div class="section-content">

            <div class="section-content-tabs">
                <div class="bct" data-bouncy-tabs>
                    <div class="bct__nav" role="tablist" aria-label="About us">
                        <span class="bct__indicator" data-bct-indicator="" aria-hidden="true"></span>
                        <button class="bct__tab is-active" role="tab" id="bct-tab-1" aria-controls="bct-panel-1" aria-selected="true" tabindex="0" data-bct-tab="">Who we are</button>
                        <button class="bct__tab" role="tab" id="bct-tab-2" aria-controls="bct-panel-2" aria-selected="false" tabindex="-1" data-bct-tab="">What we do</button>
                    </div>
                    <!-- Swiper Tabs -->
                    <div id="swiper-tabs-footer" class="swiper swiper-tabs swiper-tabs-footer" data-tabs="wrapper">
                        <div class="swiper-wrapper">
                            <div class="swiper-slide">
                                <p class="bct__text" data-bct-item="" data-split="heading" data-split-reveal="lines">Independent communications<br />and brand-experience agency based in <br />Washington, D.C. <span class="intro__time" data-current-time></span> Working nationally + globally.</p>
                            </div>
                            <div class="swiper-slide">
                                <p class="bct__text" data-bct-item="" data-split="heading" data-split-reveal="lines">We specialize in strategic communications, brand launches, media and influencer relations, cultural partnerships, experiential programming, and digital strategy.</p>
                            </div>
                        </div>
                        <div class="swiper-button-next"></div>
                        <div class="swiper-button-prev"></div>
                        <div class="swiper-pagination"></div>
                    </div>
                </div>

                <div class="section-subline">
                    <ul class="wp-block-list">
                        <li class="btn-arrow">
                            <a data-underline-link="" href="<?php echo esc_url( home_url( '/work' ) ); ?>" data-type="category" data-id="3">Our work</a>
                        </li>
                        <li class="btn-arrow">
                            <a data-underline-link="" href="<?php echo esc_url( home_url( '/about-us' ) ); ?>" data-type="category" data-id="92">Who we are</a>
                        </li>
                        <li class="btn-arrow">
                            <a data-underline-link="" href="<?php echo esc_url( home_url( '/contact' ) ); ?>" data-type="category" data-id="0">Contact</a>
                        </li>
                    </ul>
                </div>
            </div>
        
        </div>
    </div>
</section>
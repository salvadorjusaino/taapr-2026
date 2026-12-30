<?php
/**
 * Front-end render for the "taapr/tabs" block.
 *
 * A large text that changes with the selected tab, and the tab names below it.
 * initTabSystem() (theme main.js) adds the text animation, the elastic indicator and, on phones,
 * the sliding names and the swipe. It needs Swiper, GSAP and SplitText.
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Inner content (unused, dynamic block).
 * @var WP_Block $block      Block instance.
 */

defined( 'ABSPATH' ) || exit;

$allowed_text = array(
	'br'     => array(),
	'strong' => array(),
	'b'      => array(),
	'em'     => array(),
	'i'      => array(),
	'a'      => array(
		'href'   => true,
		'target' => true,
		'rel'    => true,
	),
);

// Tabs without a name and without a text are left out.
$items = array();
foreach ( (array) ( $attributes['tabs'] ?? array() ) as $item ) {
	$name = is_array( $item ) ? trim( wp_strip_all_tags( (string) ( $item['title'] ?? '' ) ) ) : '';
	$text = is_array( $item ) ? trim( wp_kses( (string) ( $item['text'] ?? '' ), $allowed_text ) ) : '';
	if ( '' !== $name || '' !== $text ) {
		$items[] = array(
			/* translators: %d: number of the tab. */
			'name' => '' !== $name ? $name : sprintf( __( 'Tab %d', 'taapr' ), count( $items ) + 1 ),
			'text' => $text,
		);
	}
}

if ( ! $items ) {
	return;
}

$label  = ! empty( $attributes['label'] ) ? (string) $attributes['label'] : __( 'Tabs', 'taapr' );
$reveal = in_array( $attributes['reveal'] ?? '', array( 'lines', 'words', 'chars' ), true ) ? $attributes['reveal'] : 'lines';

// Unique ids, so the block can be used several times on a page.
$uid = wp_unique_id( 'bct-' );
?>

<div class="tabs">
	<div class="tabs__inner">
		<div class="bct" data-bouncy-tabs>
			<div class="swiper swiper-tabs">
				<div class="swiper-wrapper">
					<?php foreach ( $items as $i => $item ) : ?>
						<div class="swiper-slide" id="<?php echo esc_attr( "{$uid}-panel-{$i}" ); ?>" role="tabpanel" aria-labelledby="<?php echo esc_attr( "{$uid}-tab-{$i}" ); ?>" data-bct-panel>
							<p class="bct__text" data-split="heading" data-split-reveal="<?php echo esc_attr( $reveal ); ?>"><?php echo $item['text']; // phpcs:ignore WordPress.Security.EscapeOutput ?></p>
						</div>
					<?php endforeach; ?>
				</div>
				<div class="swiper-pagination" aria-hidden="true"></div>
			</div>
			<div class="bct__nav" data-bct-nav>
				<div class="bct__list" role="tablist" aria-label="<?php echo esc_attr( $label ); ?>">
					<?php foreach ( $items as $i => $item ) : ?>
						<button type="button" class="bct__tab<?php echo 0 === $i ? ' is-active' : ''; ?>" role="tab" id="<?php echo esc_attr( "{$uid}-tab-{$i}" ); ?>" aria-controls="<?php echo esc_attr( "{$uid}-panel-{$i}" ); ?>" aria-selected="<?php echo 0 === $i ? 'true' : 'false'; ?>" tabindex="<?php echo 0 === $i ? '0' : '-1'; ?>" data-bct-tab><span><?php echo esc_html( $item['name'] ); ?></span></button>
					<?php endforeach; ?>
					<span class="bct__indicator" data-bct-indicator aria-hidden="true"></span>
				</div>
			</div>
		</div>
	</div>
</div>

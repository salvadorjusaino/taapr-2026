<?php
/**
 * Front-end render for the "taapr/reveal-heading-text" block.
 *
 * Every phrase is printed in the same grid cell, split into masked words.
 * initRevealHeadingText() (theme main.js) only switches classes (is-active / is-leaving);
 * the motion lives in style.css.
 * Without JavaScript the first phrase stays visible.
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Inner content (unused, dynamic block).
 * @var WP_Block $block      Block instance.
 */

defined( 'ABSPATH' ) || exit;

$phrases = array();
foreach ( (array) ( $attributes['phrases'] ?? array() ) as $phrase ) {
	$phrase = is_string( $phrase ) ? trim( $phrase ) : '';
	if ( '' !== $phrase ) {
		$phrases[] = $phrase;
	}
}

$links = array();
foreach ( (array) ( $attributes['links'] ?? array() ) as $item ) {
	$label = is_array( $item ) && isset( $item['label'] ) ? trim( (string) $item['label'] ) : '';
	if ( '' !== $label ) {
		$links[] = array(
			'label'  => $label,
			'url'    => $item['url'] ?? '',
			'newTab' => ! empty( $item['newTab'] ),
		);
	}
}

// Optional text under the headline.
$text = wp_kses(
	(string) ( $attributes['text'] ?? '' ),
	array(
		'br'     => array(),
		'strong' => array(),
		'em'     => array(),
		'a'      => array(
			'href'   => true,
			'target' => true,
			'rel'    => true
		),
	)
);

$text = str_replace( '<a', '<a data-underline-link ', $text );
$has_text = '' !== trim( wp_strip_all_tags( $text ) );

if ( ! $phrases && ! $has_text && ! $links ) {
	return;
}

$tag      = 2 === (int) ( $attributes['headingLevel'] ?? 1 ) ? 'h2' : 'h1';
$interval = min( 10, max( 1.5, (float) ( $attributes['interval'] ?? 3 ) ) );
$loop     = ! isset( $attributes['loop'] ) || ! empty( $attributes['loop'] );
?>
<div class="reveal-heading-text" data-reveal-heading-text data-interval="<?php echo esc_attr( (string) (int) ( $interval * 1000 ) ); ?>" data-loop="<?php echo $loop ? '1' : '0'; ?>">
	<div class="reveal-heading-text__inner">
	<?php if ( $phrases ) : ?>
		<<?php echo $tag; // phpcs:ignore WordPress.Security.EscapeOutput ?> class="reveal-heading-text__title">
			<?php // Screen readers and search engines get the full text once; the animated copy is hidden from them. ?>
			<span class="reveal-heading-text__sr"><?php echo esc_html( implode( ' ', $phrases ) ); ?></span>
			<span class="reveal-heading-text__stage" aria-hidden="true">
				<?php foreach ( $phrases as $i => $phrase ) : ?>
					<span class="reveal-heading-text__phrase<?php echo 0 === $i ? ' is-active' : ''; ?>"><?php
					foreach ( preg_split( '/\s+/', $phrase ) as $w => $word ) {
						// The space between words is what lets the phrase wrap on mobile.
						printf(
							'%1$s<span class="reveal-heading-text__word"><span class="reveal-heading-text__word-inner" style="--i:%2$d">%3$s</span></span>',
							$w ? ' ' : '',
							(int) $w,
							esc_html( $word )
						);
					}
					?></span>
				<?php endforeach; ?>
			</span>
		</<?php echo $tag; // phpcs:ignore WordPress.Security.EscapeOutput ?>>
	<?php endif; ?>

	<?php if ( $has_text ) : ?>
		<p class="reveal-heading-text__text"><?php echo $text; // phpcs:ignore WordPress.Security.EscapeOutput ?></p>
	<?php endif; ?>

	<?php if ( $links ) : ?>
		<ul class="reveal-heading-text__links">
			<?php foreach ( $links as $item ) : ?>
				<li>
					<a class="reveal-heading-text__link"<?php echo '' !== $item['url'] ? ' href="' . esc_url( $item['url'] ) . '"' : ''; ?><?php echo $item['newTab'] ? ' target="_blank" rel="noopener noreferrer"' : ''; ?>>
						<span><?php echo esc_html( $item['label'] ); ?></span>
						<span class="reveal-heading-text__arrow link-arrow" aria-hidden="true"><svg xmlns="http://www.w3.org/2000/svg" width="26" height="8" fill="none" viewBox="0 0 26 8"><path fill="currentColor" d="M0 3.682v.5h25v-1H0zm25.354.354a.5.5 0 0 0 0-.708L22.172.146a.5.5 0 1 0-.707.708l2.828 2.828-2.828 2.828a.5.5 0 1 0 .707.708z"/></svg></span>
					</a>
				</li>
			<?php endforeach; ?>
		</ul>
	<?php endif; ?>
	</div>
</div>

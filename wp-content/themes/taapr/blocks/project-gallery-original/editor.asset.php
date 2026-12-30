<?php
// Sin build no se genera este archivo solo: le dice a WordPress de qué scripts depende editor.js
// (así los globales wp.* ya existen cuando se ejecuta).
return array(
	'dependencies' => array( 'wp-blocks', 'wp-element', 'wp-block-editor', 'wp-components', 'wp-i18n' ),
	'version'      => '1.0.0',
);

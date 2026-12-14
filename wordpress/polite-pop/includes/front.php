<?php
defined( 'ABSPATH' ) || exit;

add_action( 'wp_enqueue_scripts', 'polite_pop_enqueue' );

function polite_pop_enqueue() {
	$setup = polite_pop_page_setup( (string) get_option( POLITE_POP_OPTION, '' ), polite_pop_bundles(), polite_pop_shared_key() );
	if ( null === $setup ) {
		return;
	}
	wp_enqueue_script( 'polite-pop', plugins_url( 'js/' . $setup['file'], POLITE_POP_FILE ), array(), POLITE_POP_VERSION, true );
	wp_add_inline_script( 'polite-pop', $setup['script'], 'before' );
}

function polite_pop_bundles() {
	$files = glob( plugin_dir_path( POLITE_POP_FILE ) . 'js/polite-pop*.min.js' );
	return array_map( 'basename', $files ? $files : array() );
}

function polite_pop_shared_key() {
	return is_multisite() && ! is_subdomain_install() ? 'politepop-' . get_current_blog_id() : '';
}

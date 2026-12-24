<?php
defined( 'ABSPATH' ) || exit;

add_action( 'wp_enqueue_scripts', 'polite_pop_enqueue' );
add_shortcode( 'polite_pop', 'polite_pop_shortcode' );

function polite_pop_enqueue() {
	$placement = polite_pop_get_placement();
	if ( ! polite_pop_should_enqueue( $placement ) ) {
		return;
	}
	polite_pop_enqueue_assets();
}

function polite_pop_shortcode() {
	$placement = polite_pop_get_placement();
	if ( ! empty( $placement['enabled'] ) && is_singular() ) {
		polite_pop_enqueue_assets();
	}
	return '';
}

function polite_pop_should_enqueue( $placement ) {
	if ( empty( $placement['enabled'] ) ) {
		return false;
	}
	if ( ! empty( $placement['posts'] ) && is_singular( 'post' ) ) {
		return true;
	}
	if ( ! empty( $placement['pages'] ) && is_page() ) {
		return true;
	}
	return polite_pop_post_has_shortcode();
}

function polite_pop_post_has_shortcode() {
	if ( ! is_singular() ) {
		return false;
	}
	$object = get_queried_object();
	if ( ! is_object( $object ) || ! isset( $object->post_content ) ) {
		global $post;
		$object = $post;
	}
	return is_object( $object ) && isset( $object->post_content ) && is_string( $object->post_content ) && has_shortcode( $object->post_content, 'polite_pop' );
}

function polite_pop_enqueue_assets() {
	if ( wp_script_is( 'polite-pop', 'enqueued' ) ) {
		return;
	}
	$setup = polite_pop_page_setup( (string) get_option( POLITE_POP_OPTION, '' ), polite_pop_bundles(), polite_pop_shared_key() );
	if ( null === $setup ) {
		return;
	}
	wp_enqueue_script( 'polite-pop', plugins_url( 'js/polite-pop.min.js', POLITE_POP_FILE ), array(), POLITE_POP_VERSION, true );
	wp_add_inline_script( 'polite-pop', $setup['script'], 'before' );
}

function polite_pop_bundles() {
	return file_exists( plugin_dir_path( POLITE_POP_FILE ) . 'js/polite-pop.min.js' ) ? array( 'polite-pop.min.js' ) : array();
}

function polite_pop_shared_key() {
	return is_multisite() && ! is_subdomain_install() ? 'politepop-' . get_current_blog_id() : '';
}

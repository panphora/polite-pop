<?php
defined( 'ABSPATH' ) || exit;

const POLITE_POP_OPTION           = 'polite_pop_config';
const POLITE_POP_PLACEMENT_OPTION = 'polite_pop_placement';
const POLITE_POP_MAX_BYTES        = 65536;
const POLITE_POP_DEPTH            = 32;

function polite_pop_default_placement() {
	return array(
		'enabled' => true,
		'posts'   => true,
		'pages'   => false,
	);
}

function polite_pop_to_bool( $value, $fallback ) {
	if ( is_bool( $value ) ) {
		return $value;
	}
	if ( is_int( $value ) || is_string( $value ) ) {
		$normalized = strtolower( trim( (string) $value ) );
		if ( in_array( $normalized, array( '1', 'true', 'on', 'yes' ), true ) ) {
			return true;
		}
		if ( in_array( $normalized, array( '0', 'false', 'off', 'no', '' ), true ) ) {
			return false;
		}
	}
	return (bool) $fallback;
}

function polite_pop_sanitize_placement( $input ) {
	$defaults = polite_pop_default_placement();
	if ( ! is_array( $input ) ) {
		return $defaults;
	}
	if ( array_key_exists( 'enabled', $input ) ) {
		$enabled = polite_pop_to_bool( $input['enabled'], $defaults['enabled'] );
	} elseif ( array_key_exists( 'off', $input ) ) {
		$enabled = ! polite_pop_to_bool( $input['off'], false );
	} else {
		$enabled = $defaults['enabled'];
	}
	$posts = array_key_exists( 'posts', $input ) ? polite_pop_to_bool( $input['posts'], $defaults['posts'] ) : $defaults['posts'];
	$pages = array_key_exists( 'pages', $input ) ? polite_pop_to_bool( $input['pages'], $defaults['pages'] ) : $defaults['pages'];
	return array(
		'enabled' => (bool) $enabled,
		'posts'   => (bool) $posts,
		'pages'   => (bool) $pages,
	);
}

function polite_pop_get_placement() {
	return polite_pop_sanitize_placement( get_option( POLITE_POP_PLACEMENT_OPTION, polite_pop_default_placement() ) );
}

function polite_pop_parse_config( $input ) {
	$text = trim( (string) $input );
	if ( '' === $text ) {
		return array( 'json' => '', 'error' => '' );
	}
	if ( strlen( $text ) > POLITE_POP_MAX_BYTES ) {
		return array( 'json' => '', 'error' => 'too_long' );
	}
	if ( preg_match( '/politePopConfig\s*=\s*(\{.*?\})\s*;?\s*<\/script>/is', $text, $match ) ) {
		$text = $match[1];
	} elseif ( preg_match( '/politePopConfig\s*=\s*(\{.*\})\s*;?\s*$/s', $text, $match ) ) {
		$text = $match[1];
	}
	$config = json_decode( $text, false, POLITE_POP_DEPTH );
	if ( ! $config instanceof stdClass ) {
		return array( 'json' => '', 'error' => 'not_json' );
	}
	$error = polite_pop_config_error( $config );
	if ( '' !== $error ) {
		return array( 'json' => '', 'error' => $error );
	}
	return array( 'json' => wp_json_encode( $config, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ), 'error' => '' );
}

function polite_pop_config_error( $config ) {
	if ( property_exists( $config, 'asks' ) ) {
		if ( ! $config->asks instanceof stdClass ) {
			return 'bad_asks';
		}
		foreach ( get_object_vars( $config->asks ) as $ask ) {
			if ( ! $ask instanceof stdClass && false !== $ask ) {
				return 'bad_asks';
			}
		}
	}
	if ( property_exists( $config, 'character' ) && false !== $config->character && ! polite_pop_is_name( $config->character ) ) {
		return 'bad_character';
	}
	return '';
}

function polite_pop_is_name( $value ) {
	return is_string( $value ) && 1 === preg_match( '/^[a-z][a-z0-9-]{0,39}$/', $value );
}

function polite_pop_pretty( $json ) {
	$config = '' === $json ? null : json_decode( $json, false, POLITE_POP_DEPTH );
	return $config instanceof stdClass ? wp_json_encode( $config, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ) : '';
}

function polite_pop_page_setup( $json, $bundles, $shared_key = '' ) {
	$parsed = polite_pop_parse_config( $json );
	if ( '' === $parsed['json'] || ! in_array( 'polite-pop.min.js', $bundles, true ) ) {
		return null;
	}
	$config = json_decode( $parsed['json'], false, POLITE_POP_DEPTH );
	if ( '' !== $shared_key && ! property_exists( $config, 'storageKey' ) ) {
		$config->storageKey = $shared_key;
	}
	if ( ! property_exists( $config, 'credit' ) ) {
		$config->credit = false;
	}
	$script = 'window.politePopConfig = ' . wp_json_encode( $config, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT ) . ';';
	return array(
		'file'   => 'polite-pop.min.js',
		'script' => $script,
	);
}

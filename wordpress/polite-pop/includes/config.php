<?php
defined( 'ABSPATH' ) || exit;

const POLITE_POP_OPTION    = 'polite_pop_config';
const POLITE_POP_MAX_BYTES = 65536;
const POLITE_POP_DEPTH     = 32;

function polite_pop_parse_config( $input ) {
	$text = trim( (string) $input );
	if ( '' === $text ) {
		return array( 'json' => '', 'error' => '' );
	}
	if ( strlen( $text ) > POLITE_POP_MAX_BYTES ) {
		return array( 'json' => '', 'error' => 'too_long' );
	}
	if ( preg_match( '/politePopConfig\s*=\s*(\{.*\})\s*;?\s*(?:<\/script>|$)/s', $text, $match ) ) {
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
		if ( ! is_array( $config->asks ) || array() === $config->asks ) {
			return 'bad_asks';
		}
		foreach ( $config->asks as $ask ) {
			if ( ! $ask instanceof stdClass ) {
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
	$file   = 'polite-pop.min.js';
	if ( isset( $config->character ) && is_string( $config->character ) && 'wave' !== $config->character ) {
		$wanted = 'polite-pop.' . $config->character . '.min.js';
		if ( in_array( $wanted, $bundles, true ) ) {
			$file = $wanted;
		} else {
			unset( $config->character );
		}
	}
	if ( '' !== $shared_key ) {
		if ( ! property_exists( $config, 'frequency' ) ) {
			$config->frequency = new stdClass();
		}
		if ( $config->frequency instanceof stdClass && ! isset( $config->frequency->key ) ) {
			$config->frequency->key = $shared_key;
		}
	}
	if ( ! property_exists( $config, 'credit' ) ) {
		$config->credit = false;
	}
	$script = 'window.politePopConfig = ' . wp_json_encode( $config, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT ) . ';';
	return array(
		'file'   => $file,
		'script' => $script,
	);
}

/*!
 * moon-status-widget — a tiny, dependency-light live Moon status card
 * for amateur radio / EME operators.
 *
 * Drop an empty container on your page and set your location with either a
 * Maidenhead grid locator or plain latitude/longitude:
 *
 *   <div class="moon-status-widget" data-locator="JO21WA"></div>
 *   <div class="moon-status-widget" data-lat="51.02" data-lon="5.875"></div>
 *
 * Then load suncalc.js and this file. All the markup is built for you.
 * Everything runs in the browser — no API keys, no server, no tracking.
 *
 * MIT licensed. Astronomy by the vendored SunCalc build (see suncalc.js).
 */
(function () {
    'use strict';

    // --- Maidenhead grid locator -> {lat, lon} of the square centre --------
    // Accepts 4-char (e.g. "JO21") or 6-char (e.g. "JO21WA") locators.
    function locatorToLatLon(loc) {
        loc = String(loc).trim().toUpperCase();
        if (!/^[A-R]{2}[0-9]{2}([A-X]{2})?$/.test(loc)) return null;
        var lon = -180 + (loc.charCodeAt(0) - 65) * 20 + (loc.charCodeAt(2) - 48) * 2;
        var lat = -90 + (loc.charCodeAt(1) - 65) * 10 + (loc.charCodeAt(3) - 48) * 1;
        if (loc.length === 6) {
            lon += (loc.charCodeAt(4) - 65) * (5 / 60) + 2.5 / 60;   // + half subsquare
            lat += (loc.charCodeAt(5) - 65) * (2.5 / 60) + 1.25 / 60;
        } else {
            lon += 1;    // centre of the 2° square
            lat += 0.5;  // centre of the 1° square
        }
        return { lat: lat, lon: lon };
    }

    function phaseName(p) {
        if (p < 0.033 || p > 0.967) return 'New Moon';
        if (p < 0.217) return 'Waxing Crescent';
        if (p < 0.283) return 'First Quarter';
        if (p < 0.467) return 'Waxing Gibbous';
        if (p < 0.533) return 'Full Moon';
        if (p < 0.717) return 'Waning Gibbous';
        if (p < 0.783) return 'Last Quarter';
        return 'Waning Crescent';
    }
    function phaseEmoji(p) {
        if (p < 0.033 || p > 0.967) return '🌑';
        if (p < 0.217) return '🌒';
        if (p < 0.283) return '🌓';
        if (p < 0.467) return '🌔';
        if (p < 0.533) return '🌕';
        if (p < 0.717) return '🌖';
        if (p < 0.783) return '🌗';
        return '🌘';
    }
    function fmtTime(d) {
        if (!d) return '—';
        return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    function escapeHtml(s) {
        return String(s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    function template(label) {
        return '' +
            '<h3><span class="msw-title">🌙 Live Moon Status</span>' +
            (label ? ' <span class="msw-grid-tag">for ' + escapeHtml(label) + '</span>' : '') +
            '</h3>' +
            '<div class="msw-grid">' +
            '<div class="msw-icon" data-f="icon">🌙</div>' +
            '<div class="msw-details">' +
            row('Phase', 'phase') +
            row('Illumination', 'illum') +
            row('Azimuth', 'az') +
            row('Elevation', 'el') +
            row('Distance', 'dist') +
            row('Moonrise', 'rise') +
            row('Moonset', 'set') +
            '</div></div>' +
            '<div class="msw-updated" data-f="updated"></div>';
    }
    function row(label, field) {
        return '<div class="msw-row"><span class="msw-label">' + label +
            '</span><span class="msw-value" data-f="' + field + '">–</span></div>';
    }

    function resolveLocation(card) {
        var loc = card.getAttribute('data-locator');
        if (loc) {
            var ll = locatorToLatLon(loc);
            if (!ll) return { error: 'Invalid grid locator: ' + escapeHtml(loc) };
            return { lat: ll.lat, lon: ll.lon, label: loc.trim().toUpperCase() };
        }
        var latAttr = card.getAttribute('data-lat');
        var lonAttr = card.getAttribute('data-lon');
        if (latAttr !== null && lonAttr !== null) {
            var lat = parseFloat(latAttr), lon = parseFloat(lonAttr);
            if (isNaN(lat) || isNaN(lon)) return { error: 'Invalid data-lat / data-lon' };
            var label = card.getAttribute('data-label');
            if (!label) label = lat.toFixed(3) + ', ' + lon.toFixed(3);
            return { lat: lat, lon: lon, label: label };
        }
        return { error: 'Set data-locator or data-lat / data-lon' };
    }

    function makeUpdater(card, lat, lon) {
        function field(name) { return card.querySelector('[data-f="' + name + '"]'); }
        return function update() {
            if (typeof SunCalc === 'undefined') return;
            var now = new Date();
            var illum = SunCalc.getMoonIllumination(now);
            var pos = SunCalc.getMoonPosition(now, lat, lon);
            var times = SunCalc.getMoonTimes(now, lat, lon);

            // This SunCalc build returns azimuth/altitude already in degrees
            // (azimuth as a compass bearing from true north).
            var az = pos.azimuth, el = pos.altitude;

            field('icon').textContent = phaseEmoji(illum.phase);
            field('phase').textContent = phaseName(illum.phase);
            field('illum').textContent = Math.round(illum.fraction * 100) + '%';
            field('az').textContent = az.toFixed(1) + '°';

            var elEl = field('el');
            elEl.textContent = el.toFixed(1) + '°' + (el < 0 ? ' (below horizon)' : ' (visible)');
            elEl.className = 'msw-value ' + (el < 0 ? 'msw-below' : 'msw-above');

            field('dist').textContent = Math.round(pos.distance).toLocaleString() + ' km';
            var noRiseSet = times.alwaysUp || times.alwaysDown;
            field('rise').textContent = noRiseSet ? '—' : fmtTime(times.rise);
            field('set').textContent = noRiseSet ? '—' : fmtTime(times.set);
            field('updated').textContent = 'Updated ' + now.toLocaleTimeString();
        };
    }

    function initCard(card) {
        if (card.getAttribute('data-msw-ready') === '1') return;
        var loc = resolveLocation(card);
        if (loc.error) {
            card.innerHTML = '<p class="msw-error">moon-status-widget: ' + loc.error + '</p>';
            return;
        }
        card.setAttribute('data-msw-ready', '1');
        card.innerHTML = template(loc.label);
        var update = makeUpdater(card, loc.lat, loc.lon);
        update();
        setInterval(update, 30000);
    }

    function initAll() {
        var cards = document.querySelectorAll('.moon-status-widget');
        for (var i = 0; i < cards.length; i++) initCard(cards[i]);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initAll);
    } else {
        initAll();
    }

    // Expose helpers for advanced/dynamic use (e.g. the demo page's live input).
    window.MoonStatusWidget = { init: initAll, initCard: initCard, locatorToLatLon: locatorToLatLon };
})();

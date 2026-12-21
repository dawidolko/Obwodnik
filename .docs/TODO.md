# TODO

## For the owner

- [ ] **Domain.** In the DNS zone of `dawidolko.pl` add the record `CNAME  obwodnik  dawidolko.github.io.` Then set `obwodnik.dawidolko.pl` as the custom domain in the repository's Pages settings and build with `SITE_URL=https://obwodnik.dawidolko.pl` and `BASE_PATH=/` (two lines under `env` in `deploy.yml`; the crawl and browser tests read the same variables). Until then the address is `https://dawidolko.github.io/Obwodnik/`.
- [ ] **A read by a practising electrician** of the chapters on protection, rooms and measurements.

## Simulation

- [ ] Impulse (latching) relay with several bell pushes.
- [ ] Motor protection switch and the pair of contactors that turns a motor both ways.
- [ ] Surge protective device and a PEN split drawn as its own part.
- [ ] Types AC, A and B of residual-current devices with a direct-current leak.
- [ ] A cable length for each wire, so voltage drop shows on the board.

## Bench

- [ ] Turning a part by 90 degrees and mirroring it.
- [ ] Choosing several parts at once and moving them together.
- [ ] A hand-set corner on a wire when the automatic path is not the wanted one.
- [ ] On a phone the two floating buttons (support, accessibility) can cover the lower left corner of the circuit on the home page until one scrolls. On the bench and task pages they already wait at the end of the page.

## Content

- [ ] Limits for residual-current device times and touch currents, once a source that can be named is found. Left out for now.
- [ ] More tasks: a room with sockets and light on two circuits, a cooker, a bathroom fan with run-on.

## Quality

- [ ] A test with people who use a screen reader, in Polish.
- [ ] A test on a real iPhone and a mid-range Android phone; so far touch was tested in an emulated browser.

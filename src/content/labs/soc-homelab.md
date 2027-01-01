---
title: "SOC Home Lab"
date: 2026-08-03
description: "A security operations lab modeled on a small equipment manufacturer, with an office network and a factory network to defend."
status: Active
link: https://github.com/kristianjosipuremovic/soc_homelab
tags: [SOC, ICS, pfSense, Wazuh, Networking]
---

I'm building a small company to defend. It has a corporate network, like any office, and an operations network with a simulated industrial controller. Three kinds of attackers shape the design: a ransomware gang, a nation-state and an insider.

## How it's laid out

<picture>
  <source media="(max-width: 40rem)" srcset="/images/soc-lab-phone.svg" width="340" height="664" />
  <img src="/images/soc-lab.svg" width="800" height="364" alt="Diagram of the lab. A pfSense firewall connects four segments: Attacker, Corporate, Monitoring and Operations, and denies traffic between them by default. Corporate and Operations send their logs to Wazuh in Monitoring. A fifth segment, Malware analysis, is not connected to anything." />
</picture>

- **The corporate network can't reach operations.** An attacker who gets into the office shouldn't be able to touch the controller.
- **Monitoring covers both networks.** Corporate and operations send their logs to Wazuh, so I can watch them in one place.
- **Attacks happen on a schedule.** The attacker segment is blocked until I open a temporary rule for a campaign.

## Where it stands

The design and firewall rules are written up. Next I'm writing Sigma, Suricata and YARA detection rules, then running one attack campaign for each kind of attacker.

## Read more

- [Network design](/labs/soc-network-design/): how I planned the segments
- [pfSense](/labs/pfsense/): the firewall rules and the reasons for them
- [Modbus](/labs/modbus/), [OpenPLC](/labs/openplc/) and [ScadaBR](/labs/scadabr/): the industrial side

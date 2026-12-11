/* ================================================================ */
/*  Single source of truth for the five Waste Wright Consultancy     */
/*  services. Consumed by the Services() section (app/page.js), the  */
/*  HeroOrbit chip hover-cards, the "Before you go" popup checklist  */
/*  and the footer contact form's service select, so copy and order  */
/*  can never diverge between them.                                  */
/*                                                                   */
/*  `k` is the short category tag shown on the card and the orbit    */
/*  chip, and is also the value stored by both forms — submitForm.js */
/*  maps it back to the full title `t` for the notification email.   */
/* ================================================================ */

export const SERVICES = [
  {
    n: '01',
    t: 'Services for EPR E-Waste Management',
    k: 'E-Waste',
    d: 'Registration and ongoing compliance under the E-Waste (Management) Rules, 2022 for producers, manufacturers, refurbishers and recyclers — from CPCB portal registration and EPR documentation through to periodic compliance filings and target reconciliation.',
  },
  {
    n: '02',
    t: 'Services for Battery Waste Management',
    k: 'Battery',
    d: 'The EPR for battery waste management defines the functionalities of the EPR, wherein the producers, including importers of batteries, are held responsible for recycling, refurbishing, and collection of waste batteries.',
  },
  {
    n: '03',
    t: 'Services for Plastic Waste Management',
    k: 'Plastic',
    d: 'EPR for Plastic Waste Management is the mandatory registration for PIBOs with the Central and State Pollution Control Boards as per the scope of their operations. This ensures the fulfillment of EPR obligations and management of plastic waste happens in compliance with the guidelines of CPCB. Ongoing compliance then encourages producers, importers and brand owners to ensure the best management of the waste originating from their business entities.',
  },
  {
    n: '04',
    t: 'Services for Tyre Waste Management',
    k: 'Waste Tyres',
    d: 'EPR for waste tyre has become a key compliance requirement for businesses dealing with tyres. Every stage, from certification and recycling to registration, has an immediate effect on operations and legal status. Understanding the procedure, roles, and renewal guarantees seamless compliance while facilitating effective waste tyre recycling and sustainable business growth.',
  },
  {
    n: '05',
    t: 'Audit & EC Support',
    k: 'Audit & EC',
    d: 'Environmental consultancy and audit support under one engagement. Our team — qualified across law, geology, environmental science and engineering — advises on regulatory norms and environmental clearance, then carries that work through internal and external audits: preparing the required documentation, answering auditors directly, and keeping financial and statutory records transparent and compliant.',
  },
]

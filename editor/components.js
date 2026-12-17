/**
 * What the page editor knows about this site's components: one entry per component the editor
 * offers, with its title, icon, props and what a new one starts with. How each one looks is in
 * views.jsx. A component missing here still opens and saves, as a plain box with its props in the
 * sidebar.
 *
 *   props      name → { type, label, help, options: [[value, label]…], default, required }
 *              in the order a new block writes them (Keystatic's order, for the pages it edits);
 *              type is string, number, boolean, image (a file name) or expression (code, shown)
 *   children   false: written self-closing, takes no content
 *   parent     components it may only be placed inside; allowed: the only ones it takes
 *   initial    props a new one is written with (default: every prop that has a default, plus the
 *              required ones); content: Markdown it starts with; template: child components
 *   inserter   false: kept on pages that have it, not offered for new ones
 *
 * Labels and options follow keystatic.config.ts, so both editors describe a component the same way.
 */
import {
  group, heading, column, columns, cover, button, listView, help, payment, mapMarker, envelope,
  chartBar, people, calendar, box, grid, category,
} from '@wordpress/icons';

const tone = { type: 'string', label: 'Background', options: [['plain', 'Page colour'], ['surface', 'Light grey'], ['brand', 'Brand colour'], ['dark', 'Dark']], default: 'plain' };
const rounded = { type: 'boolean', label: 'Rounded corners', default: false };
const align = { type: 'string', label: 'Alignment', options: [['left', 'Left'], ['center', 'Centred']], default: 'left' };
const buttonVariant = { type: 'string', label: 'Style', options: [['primary', 'Button colour'], ['brand', 'Brand colour'], ['accent', 'Accent colour'], ['outline', 'Outline']], default: 'primary', optional: true };

// The starter's components, which every site built from it has.
const shared = {
  Section: {
    title: 'Section',
    description: 'A full-width band of the page.',
    icon: group,
    props: { tone, rounded, align },
    template: [],
  },
  SectionHeader: {
    title: 'Section heading',
    description: 'A heading with an optional small label above it. Text inside is the intro.',
    icon: heading,
    props: {
      kicker: { type: 'string', label: 'Small label above' },
      title: { type: 'string', label: 'Heading', inline: true },
      level: { type: 'number', label: 'Heading level', help: '1 for the page’s main heading, 2 otherwise.', options: [[1, '1 (page heading)'], [2, '2']], default: 2 },
    },
    initial: { kicker: '', title: 'Heading', level: 2 },
  },
  Prose: {
    title: 'Text column',
    description: 'A readable column of text.',
    icon: column,
    props: { center: { type: 'boolean', label: 'Centre the column', default: false } },
    content: 'Text.',
  },
  Button: {
    title: 'Button',
    description: 'A link styled as a button.',
    icon: button,
    children: false,
    props: {
      label: { type: 'string', label: 'Text', required: true, inline: true },
      href: { type: 'string', label: 'Link to', help: 'A page on this site such as /contact/, or a full web address.', required: true },
      variant: buttonVariant,
    },
    initial: { label: 'Button', href: '/' },
  },
  Faq: {
    title: 'Question list',
    description: 'A list of questions that open to show their answers.',
    icon: listView,
    props: {},
    allowed: ['FaqItem'],
    template: [['FaqItem', { question: 'New question' }]],
  },
  FaqItem: {
    title: 'Question',
    description: 'One question; its answer is the text inside.',
    icon: help,
    parent: ['Faq'],
    props: {
      question: { type: 'string', label: 'Question', required: true, inline: true },
      open: { type: 'boolean', label: 'Start opened', default: false },
    },
    initial: { question: 'New question', open: false },
    content: 'The answer.',
  },
  Card: { title: 'Card', description: 'A white box with rounded corners.', icon: box, props: {}, content: 'Text.' },
  Columns: {
    title: 'Two columns',
    description: 'Two columns side by side, stacked on small screens.',
    icon: columns,
    props: { align: { type: 'string', label: 'Vertical alignment', options: [['center', 'Middle'], ['start', 'Top']], default: 'center', optional: true } },
  },
  ContactForm: {
    title: 'Contact form',
    description: 'Name, email and message, emailed to you.',
    icon: envelope,
    children: false,
    props: {
      button: { type: 'string', label: 'Button text', default: 'Send message', optional: true },
      success: { type: 'string', label: 'Message after sending', default: 'Thanks! Your message has been sent, and we’ll reply soon.', optional: true },
    },
    initial: {},
  },
  ContactDetails: { title: 'Contact details', description: 'Phone, email and address from the site settings.', icon: mapMarker, children: false, props: {} },
  FeatureCards: {
    title: 'Feature cards',
    description: 'A row of small items, each with an icon, a title and text.',
    icon: category,
    children: false,
    props: {
      variant: { type: 'string', label: 'Style', options: [['cards', 'Cards'], ['plain', 'Plain'], ['list', 'List'], ['stats', 'Statistics']], default: 'cards', optional: true },
      items: { type: 'expression', label: 'Items' },
    },
    inserter: false,
  },
  PhotoPanel: {
    title: 'Photo panel',
    description: 'A large photo with a text card over one side.',
    icon: cover,
    props: { image: { type: 'expression', label: 'Photo' }, alt: { type: 'string', label: 'Alt text' }, focus: { type: 'string', label: 'Keep in view', help: 'CSS position, e.g. 94% 56%.', default: 'center', optional: true } },
    inserter: false,
  },
  AuthorBio: {
    title: 'Author bio',
    description: 'An author’s biography from their author file.',
    icon: people,
    children: false,
    props: { author: { type: 'string', label: 'Author file', required: true }, heading: { type: 'string', label: 'Heading', inline: true } },
    initial: { author: '', heading: '' },
  },
};

// Everything this site's pages can use: the starter's components and its own.
export const components = {
  ...shared,
  Hero: {
    title: 'Hero',
    description: 'A large panel with a headline over an image.',
    icon: cover,
    props: {
      variant: { type: 'string', label: 'Style', options: [['gradient', 'Brand gradient'], ['photo', 'Photo, text at the bottom'], ['dark', 'Darkened photo']], default: 'gradient', optional: true },
      rounded: { type: 'boolean', label: 'Rounded corners', default: true, optional: true },
      kicker: { type: 'string', label: 'Pill label' },
      title: { type: 'string', label: 'Headline', inline: true, multiline: true },
      text: { type: 'string', label: 'Text', inline: true },
      primary: { type: 'expression', label: 'Main button' },
      secondary: { type: 'expression', label: 'Second link' },
      image: { type: 'expression', label: 'Background image' },
      level: { type: 'number', label: 'Heading level', options: [[1, '1 (page heading)'], [2, '2']], default: 1, optional: true },
    },
    initial: { title: 'Headline', text: '' },
  },
  PriceCards: {
    title: 'Price cards',
    description: 'A row of price cards, side by side on wide screens.',
    icon: grid,
    props: {},
    allowed: ['PriceCard'],
    template: [['PriceCard', {}]],
  },
  PriceCard: {
    title: 'Price card',
    description: 'One price, set large, with what it covers underneath.',
    icon: payment,
    parent: ['PriceCards'],
    props: {
      kicker: { type: 'string', label: 'Small label above', help: 'For example “One time” or “Every month”.', inline: true },
      title: { type: 'string', label: 'Title', required: true, inline: true },
      prefix: { type: 'string', label: 'Before the price', help: 'A small word such as “from”. Optional.', inline: true },
      price: { type: 'string', label: 'Price', help: 'As it should appear, for example $2,500.', required: true, inline: true },
      unit: { type: 'string', label: 'After the price', help: 'For example /month. Optional.', inline: true },
      featured: { type: 'boolean', label: 'Highlight this card', help: 'Gives it a brand-coloured border.', default: false },
    },
    initial: { kicker: 'Every month', title: 'Plan', price: '$0', unit: '/month', featured: false },
    content: 'What it covers.',
  },
  StatSlides: {
    title: 'Statistics slides',
    description: 'Statistic slides that slide sideways.',
    icon: chartBar,
    children: false,
    props: { label: { type: 'expression', label: 'Name for screen readers' }, slides: { type: 'expression', label: 'Slides' } },
    inserter: false,
  },
  BookingForm: {
    title: 'Booking form',
    description: 'Call times to pick from (Booking times settings) and contact fields.',
    icon: calendar,
    children: false,
    props: { button: { type: 'string', label: 'Button text', default: 'Request a Zoom call', optional: true } },
    initial: {},
  },
};

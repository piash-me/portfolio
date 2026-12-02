export default {
  name: 'skillCategory',
  title: 'Skill Category',
  type: 'document',
  fields: [
    { name: 'label', title: 'Category Name', type: 'string', description: 'e.g. "Operations", "Data Analysis Applied to Ops"' },
    { name: 'colorHex', title: 'Accent Color (hex)', type: 'string', description: 'e.g. #F26200. Leave blank-ish defaults alone: the site maps the old default colours to the current orange/charcoal palette automatically. Any custom colour you type here is used exactly as entered.' },
    { name: 'order', title: 'Display Order', type: 'number' },
    {
      name: 'skills',
      title: 'Skills',
      type: 'array',
      of: [{
        type: 'object',
        fields: [
          { name: 'name', title: 'Skill Name', type: 'string' },
          { name: 'level', title: 'Level (0-100)', type: 'number' },
        ],
      }],
    },
  ],
};

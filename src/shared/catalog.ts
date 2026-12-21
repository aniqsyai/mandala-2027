import type {
  CategoryId,
  MandalaChartState,
  PillarCategorySpec,
  ThemeId,
} from './types';

export const PILLAR_CATEGORIES: ReadonlyArray<PillarCategorySpec> = [
  {
    id: 'sleep',
    label: 'Better Sleep',
    shortLabel: 'Sleep',
    presets: [
      { id: 'sleep_in_bed_11pm', label: 'In bed by 11pm' },
      { id: 'sleep_no_phone_bed', label: 'No phone in bed' },
      { id: 'sleep_8_hours', label: 'Get 8 hours of sleep' },
      { id: 'sleep_wake_same_time', label: 'Wake up same time daily' },
      { id: 'sleep_no_caffeine_2pm', label: 'No caffeine after 2pm' },
      { id: 'sleep_wind_down', label: '15-min wind-down routine' },
      { id: 'sleep_morning_sun', label: 'Morning sunlight within 30m' },
    ],
  },
  {
    id: 'body',
    label: 'Better Body & Fitness',
    shortLabel: 'Fitness',
    presets: [
      { id: 'body_10k_steps', label: 'Walk 10,000 steps' },
      { id: 'body_workout_3x', label: 'Work out 3x a week' },
      { id: 'body_stretch_daily', label: 'Stretch for 10 min daily' },
      { id: 'body_run_5k', label: 'Train for a 5K run' },
      { id: 'body_strength_training', label: 'Lift weights 2x a week' },
      { id: 'body_posture_check', label: 'Fix desk posture daily' },
      { id: 'body_take_stairs', label: 'Take the stairs instead' },
    ],
  },
  {
    id: 'nutrition',
    label: 'Eat & Drink Better',
    shortLabel: 'Nutrition',
    presets: [
      { id: 'nutrition_water_2l', label: 'Drink 2L water daily' },
      { id: 'nutrition_cook_home', label: 'Cook at home 5x a week' },
      { id: 'nutrition_veggies_daily', label: 'Eat veggies every meal' },
      { id: 'nutrition_cut_sugar', label: 'Cut back on sugary drinks' },
      { id: 'nutrition_meal_prep', label: 'Sunday meal prep' },
      { id: 'nutrition_protein_breakfast', label: 'High-protein breakfast' },
      { id: 'nutrition_less_takeout', label: 'Max 1 takeout per week' },
    ],
  },
  {
    id: 'finances',
    label: 'Finances & Saving',
    shortLabel: 'Finances',
    presets: [
      { id: 'finances_track_spending', label: 'Track spending weekly' },
      { id: 'finances_emergency_fund', label: 'Build emergency fund' },
      { id: 'finances_auto_save', label: 'Auto-save 20% of income' },
      { id: 'finances_no_impulse', label: '48-hour rule on purchases' },
      { id: 'finances_cancel_subs', label: 'Audit & cut unused subs' },
      { id: 'finances_invest_monthly', label: 'Invest monthly on autopilot' },
      { id: 'finances_pack_lunch', label: 'Pack lunch for work/school' },
    ],
  },
  {
    id: 'study_career',
    label: 'Study & Career',
    shortLabel: 'Career',
    presets: [
      { id: 'study_deep_work', label: '90-min deep work daily' },
      { id: 'study_read_12_books', label: 'Read 12 books in 2027' },
      { id: 'study_ship_project', label: 'Ship 1 side project' },
      { id: 'study_learn_skill', label: 'Practice a new skill 30m/day' },
      { id: 'study_update_portfolio', label: 'Update resume & portfolio' },
      { id: 'study_no_procrastinate', label: 'Start hardest task first' },
      { id: 'study_network_monthly', label: 'Coffee chat 1x a month' },
    ],
  },
  {
    id: 'mindset',
    label: 'Mindset & Calm',
    shortLabel: 'Mindset',
    presets: [
      { id: 'mindset_journal_daily', label: 'Journal 5 min daily' },
      { id: 'mindset_meditate', label: 'Meditate 10 min' },
      { id: 'mindset_gratitude', label: 'Write 3 gratitudes' },
      { id: 'mindset_walk_outside', label: 'Daily walk without earbuds' },
      { id: 'mindset_say_no', label: 'Practice saying no kindly' },
      { id: 'mindset_weekly_review', label: 'Sunday weekly reset' },
      { id: 'mindset_breathe_pause', label: '3 deep breaths when stressed' },
    ],
  },
  {
    id: 'relationships',
    label: 'Relationships & Social',
    shortLabel: 'People',
    presets: [
      { id: 'rel_call_family', label: 'Call family every week' },
      { id: 'rel_text_friend', label: 'Check in on 1 friend weekly' },
      { id: 'rel_host_dinner', label: 'Host a hangout monthly' },
      { id: 'rel_active_listen', label: 'Put phone away when talking' },
      { id: 'rel_remember_birthdays', label: 'Never miss a birthday' },
      { id: 'rel_meet_new_people', label: 'Join 1 local club or group' },
      { id: 'rel_send_thank_you', label: 'Write genuine thank-you notes' },
    ],
  },
  {
    id: 'hobbies',
    label: 'Hobbies & Creativity',
    shortLabel: 'Hobbies',
    presets: [
      { id: 'hobbies_draw_sketch', label: 'Sketch or doodle weekly' },
      { id: 'hobbies_play_music', label: 'Practice an instrument' },
      { id: 'hobbies_write_weekly', label: 'Write 1 page a week' },
      { id: 'hobbies_photo_walk', label: 'Take photos on walks' },
      { id: 'hobbies_bake_cook', label: 'Try 1 new recipe a month' },
      { id: 'hobbies_make_no_perfection', label: 'Create badly without judging' },
      { id: 'hobbies_learn_language', label: '15 min language practice' },
    ],
  },
  {
    id: 'digital_detox',
    label: 'Less Screen Time',
    shortLabel: 'Unplug',
    presets: [
      { id: 'detox_no_scroll_morning', label: 'No scrolling first hour awake' },
      { id: 'detox_app_timers', label: '30-min social media cap' },
      { id: 'detox_grayscale_phone', label: 'Grayscale mode at night' },
      { id: 'detox_charge_outside', label: 'Charge phone outside bedroom' },
      { id: 'detox_clean_inbox', label: 'Unsubscribe from junk emails' },
      { id: 'detox_offline_sunday', label: 'Half-day offline on Sundays' },
      { id: 'detox_notifications_off', label: 'Mute non-human notifications' },
    ],
  },
  {
    id: 'habits_luck',
    label: 'Daily Habits & Luck',
    shortLabel: 'Luck',
    presets: [
      { id: 'luck_pick_up_trash', label: 'Pick up stray litter (Ohtani!)' },
      { id: 'luck_make_bed', label: 'Make bed every morning' },
      { id: 'luck_tidy_desk', label: 'Clear desk before sleeping' },
      { id: 'luck_be_on_time', label: 'Arrive 5 minutes early' },
      { id: 'luck_greet_warmly', label: 'Greet everyone warmly' },
      { id: 'luck_read_instructions', label: 'Take care of my tools' },
      { id: 'luck_keep_promises', label: 'Keep small promises to self' },
    ],
  },
  {
    id: 'travel_adventure',
    label: 'Explore & Travel',
    shortLabel: 'Explore',
    presets: [
      { id: 'travel_new_city', label: 'Visit 1 new place in 2027' },
      { id: 'travel_day_trips', label: 'Monthly local day trip' },
      { id: 'travel_hike_trail', label: 'Hike 6 new nature trails' },
      { id: 'travel_try_cafes', label: 'Explore new neighborhood spots' },
      { id: 'travel_solo_outing', label: 'Take myself on a solo date' },
      { id: 'travel_museum_park', label: 'Visit a museum or park monthly' },
      { id: 'travel_pack_light', label: 'Travel carry-on only' },
    ],
  },
  {
    id: 'other',
    label: 'Something Else',
    shortLabel: 'Other',
    presets: [
      { id: 'other_tiny_step', label: 'Do 5 min even on hard days' },
      { id: 'other_monthly_checkin', label: 'Monthly chart check-in' },
      { id: 'other_declutter_home', label: 'Donate 1 bag of clutter' },
      { id: 'other_volunteer', label: 'Volunteer once a quarter' },
      { id: 'other_fix_one_thing', label: 'Fix 1 annoying thing/month' },
      { id: 'other_celebrate_wins', label: 'Celebrate small wins' },
    ],
  },
];

export const CATEGORY_BY_ID: ReadonlyMap<CategoryId, PillarCategorySpec> = new Map(
  PILLAR_CATEGORIES.map((category) => [category.id, category])
);

export const VALID_CATEGORY_IDS: ReadonlySet<string> = new Set(
  PILLAR_CATEGORIES.map((c) => c.id)
);

const presetIds: string[] = [];
const presetToCategoryEntries: Array<[string, CategoryId]> = [];
const presetLabelEntries: Array<[string, string]> = [];

for (const category of PILLAR_CATEGORIES) {
  for (const preset of category.presets) {
    presetIds.push(preset.id);
    presetToCategoryEntries.push([preset.id, category.id]);
    presetLabelEntries.push([preset.id, preset.label]);
  }
}

export const VALID_PRESET_IDS: ReadonlySet<string> = new Set(presetIds);

export const PRESET_TO_CATEGORY: ReadonlyMap<string, CategoryId> = new Map(
  presetToCategoryEntries
);

export const PRESET_LABEL_BY_ID: ReadonlyMap<string, string> = new Map(
  presetLabelEntries
);

export const VALID_THEME_IDS: ReadonlySet<string> = new Set<ThemeId>([
  'notebook',
  'graph',
  'chalkboard',
  'zine',
]);

function presetHabit(presetId: string): { text: string; presetId: string } {
  const label = PRESET_LABEL_BY_ID.get(presetId);
  if (!label) {
    throw new Error(`Unknown presetId in EXAMPLE_CHART_2027: ${presetId}`);
  }
  return { text: label, presetId };
}

function customHabit(text: string): { text: string; presetId: null } {
  return { text, presetId: null };
}

export const EXAMPLE_CHART_2027: MandalaChartState = {
  version: 1,
  yearLabel: '2027',
  subtitle: 'Year of Steady Steps',
  theme: 'notebook',
  pillars: [
    {
      title: 'Better Sleep',
      categoryId: 'sleep',
      habits: [
        presetHabit('sleep_in_bed_11pm'),
        presetHabit('sleep_no_phone_bed'),
        presetHabit('sleep_8_hours'),
        presetHabit('sleep_wake_same_time'),
        presetHabit('sleep_no_caffeine_2pm'),
        presetHabit('sleep_wind_down'),
        presetHabit('sleep_morning_sun'),
        customHabit('Keep bedroom cool & dark'),
      ],
    },
    {
      title: 'Better Body & Fitness',
      categoryId: 'body',
      habits: [
        presetHabit('body_10k_steps'),
        presetHabit('body_workout_3x'),
        presetHabit('body_stretch_daily'),
        presetHabit('body_run_5k'),
        presetHabit('body_strength_training'),
        presetHabit('body_posture_check'),
        presetHabit('body_take_stairs'),
        customHabit('Join Saturday park run'),
      ],
    },
    {
      title: 'Eat & Drink Better',
      categoryId: 'nutrition',
      habits: [
        presetHabit('nutrition_water_2l'),
        presetHabit('nutrition_cook_home'),
        presetHabit('nutrition_veggies_daily'),
        presetHabit('nutrition_cut_sugar'),
        presetHabit('nutrition_meal_prep'),
        presetHabit('nutrition_protein_breakfast'),
        customHabit('Try 1 new soup recipe/month'),
        customHabit(''),
      ],
    },
    {
      title: 'Finances & Saving',
      categoryId: 'finances',
      habits: [
        presetHabit('finances_track_spending'),
        presetHabit('finances_emergency_fund'),
        presetHabit('finances_auto_save'),
        presetHabit('finances_no_impulse'),
        presetHabit('finances_cancel_subs'),
        presetHabit('finances_pack_lunch'),
        customHabit(''),
        customHabit(''),
      ],
    },
    {
      title: 'Study & Career',
      categoryId: 'study_career',
      habits: [
        presetHabit('study_deep_work'),
        presetHabit('study_read_12_books'),
        presetHabit('study_ship_project'),
        presetHabit('study_learn_skill'),
        presetHabit('study_update_portfolio'),
        presetHabit('study_no_procrastinate'),
        customHabit('Share notes in public'),
        customHabit(''),
      ],
    },
    {
      title: 'Mindset & Calm',
      categoryId: 'mindset',
      habits: [
        presetHabit('mindset_journal_daily'),
        presetHabit('mindset_meditate'),
        presetHabit('mindset_gratitude'),
        presetHabit('mindset_walk_outside'),
        presetHabit('mindset_weekly_review'),
        presetHabit('mindset_breathe_pause'),
        customHabit(''),
        customHabit(''),
      ],
    },
    {
      title: 'Relationships & Social',
      categoryId: 'relationships',
      habits: [
        presetHabit('rel_call_family'),
        presetHabit('rel_text_friend'),
        presetHabit('rel_host_dinner'),
        presetHabit('rel_active_listen'),
        presetHabit('rel_remember_birthdays'),
        presetHabit('rel_send_thank_you'),
        customHabit(''),
        customHabit(''),
      ],
    },
    {
      title: 'Daily Habits & Luck',
      categoryId: 'habits_luck',
      habits: [
        presetHabit('luck_pick_up_trash'),
        presetHabit('luck_make_bed'),
        presetHabit('luck_tidy_desk'),
        presetHabit('luck_be_on_time'),
        presetHabit('luck_greet_warmly'),
        presetHabit('luck_keep_promises'),
        customHabit('Clean shoes on Sundays'),
        customHabit('Smile first in elevators'),
      ],
    },
  ],
};

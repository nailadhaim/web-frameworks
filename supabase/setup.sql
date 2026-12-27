create table ingredients (
  id bigint generated always as identity primary key,
  name text not null,
  emoji text not null
);

create table potions (
  id bigint generated always as identity primary key,
  name text not null,
  emoji text not null,
  flavour_text text not null,
  drink_name text not null,
  ingredient_ids bigint[] not null
);

create table recipes (
  potion_id bigint primary key references potions on delete cascade,
  servings int not null,
  minutes int not null,
  reagents text[] not null,
  steps text[] not null
);

create table players (
  id uuid primary key default auth.uid() references auth.users on delete cascade,
  display_name text not null
);
create unique index players_unique_name on players (lower(display_name));

create table discoveries (
  player_id uuid not null default auth.uid() references auth.users on delete cascade,
  potion_id bigint not null references potions on delete cascade,
  discovered_at timestamptz not null default now(),
  primary key (player_id, potion_id)
);

create table brews (
  id bigint generated always as identity primary key,
  player_id uuid not null default auth.uid() references auth.users on delete cascade,
  potion_id bigint not null references potions on delete cascade,
  brewed_at timestamptz not null default now()
);

alter table ingredients enable row level security;
alter table potions enable row level security;
alter table recipes enable row level security;
alter table players enable row level security;
alter table discoveries enable row level security;
alter table brews enable row level security;

grant select on ingredients, potions, recipes to authenticated;
grant select, insert, update on players to authenticated;
grant select, insert, delete on discoveries to authenticated;
grant select, insert on brews to authenticated;

create policy "Ingredienten lezen" on ingredients for select to authenticated using (true);
create policy "Drankjes lezen" on potions for select to authenticated using (true);
create policy "Recepten lezen" on recipes for select to authenticated using (true);

create policy "Eigen speler lezen" on players
  for select to authenticated using ((select auth.uid()) = id);
create policy "Eigen speler aanmaken" on players
  for insert to authenticated with check ((select auth.uid()) = id);
create policy "Eigen naam wijzigen" on players
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy "Eigen ontdekkingen lezen" on discoveries
  for select to authenticated using ((select auth.uid()) = player_id);
create policy "Eigen ontdekking toevoegen" on discoveries
  for insert to authenticated with check ((select auth.uid()) = player_id);
create policy "Eigen ontdekkingen wissen" on discoveries
  for delete to authenticated using ((select auth.uid()) = player_id);

create policy "Eigen brouwsels lezen" on brews
  for select to authenticated using ((select auth.uid()) = player_id);
create policy "Eigen brouwsel toevoegen" on brews
  for insert to authenticated with check ((select auth.uid()) = player_id);

create or replace function public.record_brew(p_potion_id bigint)
returns table (is_new boolean, discovered_at timestamptz)
language plpgsql
security invoker
set search_path = ''
as $$
begin
  insert into public.discoveries (potion_id) values (p_potion_id)
    on conflict (player_id, potion_id) do nothing;
  is_new := found;

  insert into public.brews (potion_id) values (p_potion_id);

  select d.discovered_at into strict discovered_at
    from public.discoveries d
    where d.player_id = auth.uid() and d.potion_id = p_potion_id;
  return next;
end;
$$;

revoke execute on function public.record_brew(bigint) from public, anon;
grant execute on function public.record_brew(bigint) to authenticated;

insert into ingredients (name, emoji) values
  ('Lavender', '💜'),
  ('Moon milk', '🥛'),
  ('Black sesame', '⚫'),
  ('Blood orange', '🍊'),
  ('Espresso bean', '☕'),
  ('Cocoa', '🍫'),
  ('Pumpkin', '🎃'),
  ('Cinnamon', '🪵'),
  ('Honey', '🍯'),
  ('Rose petals', '🌹');

insert into potions (name, emoji, flavour_text, drink_name, ingredient_ids) values
  ('Moonlit Draught', '🌙', 'Smells like a quiet night.', 'Lavender Moon Latte', '{1,2}'),
  ('Black Magic', '🖤', 'Dark, bitter and a little bit cursed.', 'Black Magic Espresso', '{3,5}'),
  ('Pumpkin Hex', '🎃', 'Tastes like October in a mug.', 'Pumpkin Spice Latte', '{7,8}'),
  ('Vampire''s Kiss', '🧛', 'Sweet, dark and slightly dangerous.', 'Blood Orange Hot Chocolate', '{4,6}'),
  ('Rose Charm', '💗', 'Soft as a love letter.', 'Rose Honey Latte', '{9,10}'),
  ('Cobweb Cake', '🕸️', 'Crumbly, chewy and full of secrets.', 'Cobweb Brownies', '{3,6,9}'),
  ('Midnight Mocha', '🦇', 'Keeps you awake until the witching hour.', 'Dark Chocolate Mocha', '{5,6}'),
  ('Golden Hearth', '🔥', 'Warm like a crackling fireplace.', 'Cinnamon Honey Latte', '{8,9}'),
  ('Sleepy Spell', '💤', 'One sip and the owls start yawning.', 'Lavender Honey Tea', '{1,9}'),
  ('Ember Elixir', '☄️', 'A spark of citrus with a smoky finish.', 'Spiced Blood Orange Tea', '{4,8}'),
  ('Hollow Brew', '🌫️', 'Cold, strong and a little spooky.', 'Pumpkin Cold Brew', '{5,7}'),
  ('Moon Bloom', '🌸', 'Petals floating on a silver lake.', 'Rose Milk Latte', '{2,10}'),
  ('Shadow Milk', '🌑', 'Nutty and grey as a foggy morning.', 'Black Sesame Latte', '{2,3}'),
  ('Hearth Muffin', '🧁', 'Fresh from the cauldron-oven.', 'Pumpkin Chocolate Muffins', '{6,7,8}'),
  ('Love Potion', '💘', 'Use with care. Very effective.', 'Rose Hot Chocolate', '{6,10}'),
  ('Sunset Tonic', '🌅', 'Bright like the last light of the day.', 'Honey Orange Tonic', '{4,9}'),
  ('Fog Whisper', '👻', 'Light, floral and barely there.', 'Lavender Cortado', '{1,5}'),
  ('Owl''s Lullaby', '🦉', 'Golden milk for late-night witches.', 'Golden Moon Milk', '{2,8,9}'),
  ('Bloodbloom', '🥀', 'Bittersweet, like an old fairy tale.', 'Rose & Orange Cake', '{4,10}'),
  ('Grim Grounds', '💀', 'Strong enough to wake the dead.', 'Pumpkin Spice Espresso', '{5,7,8}');

insert into recipes (potion_id, servings, minutes, reagents, steps) values
  (1, 1, 5,
    array['250 ml oat milk', '1 tsp dried culinary lavender', '2 tsp honey', '½ tsp vanilla extract', '1 pinch of nutmeg'],
    array['Warm the oat milk with the lavender over low heat for 3 minutes.', 'Strain out the lavender, then stir in the honey and vanilla.', 'Froth until silky, pour into a mug and dust with nutmeg.']),
  (2, 1, 5,
    array['1 shot of espresso', '1 tbsp black sesame paste', '1 tsp maple syrup', '150 ml milk'],
    array['Whisk the sesame paste with the maple syrup and a splash of hot milk.', 'Warm and froth the rest of the milk.', 'Pour the espresso over the sesame mix and top with the milk.']),
  (3, 1, 10,
    array['2 tbsp pumpkin purée', '½ tsp cinnamon', '1 pinch of ginger and nutmeg', '1 tbsp brown sugar', '200 ml milk', '1 shot of espresso'],
    array['Heat the pumpkin, spices and sugar in a pan for 2 minutes.', 'Add the milk and whisk until hot and foamy.', 'Pour over the espresso and sprinkle with cinnamon.']),
  (4, 1, 10,
    array['250 ml milk', '40 g dark chocolate', '2 tsp cocoa powder', 'Zest of ½ blood orange', '2 tbsp blood orange juice'],
    array['Warm the milk with the orange zest.', 'Whisk in the chocolate and cocoa until smooth.', 'Stir in the juice just before serving.']),
  (5, 1, 5,
    array['250 ml milk', '1 tsp dried rose petals', '2 tsp honey', '1 shot of espresso'],
    array['Warm the milk with the rose petals for 3 minutes.', 'Strain, stir in the honey and froth.', 'Pour over the espresso and top with a few petals.']),
  (6, 9, 40,
    array['200 g dark chocolate', '150 g butter', '3 eggs', '150 g honey', '100 g flour', '2 tbsp cocoa powder', '2 tbsp black sesame seeds'],
    array['Melt the chocolate and butter together.', 'Whisk the eggs with the honey, then fold in the chocolate, flour and cocoa.', 'Pour into a tin, sprinkle with sesame in a cobweb pattern and bake 25 minutes at 180 °C.']),
  (7, 1, 5,
    array['1 shot of espresso', '2 tsp cocoa powder', '1 tsp sugar', '200 ml milk'],
    array['Stir the cocoa and sugar into the hot espresso.', 'Warm and froth the milk.', 'Pour the milk over the chocolate espresso.']),
  (8, 1, 5,
    array['1 shot of espresso', '200 ml milk', '2 tsp honey', '½ tsp cinnamon'],
    array['Stir the honey and cinnamon into the espresso.', 'Warm and froth the milk.', 'Pour the milk on top and dust with cinnamon.']),
  (9, 1, 5,
    array['250 ml hot water', '1 tsp dried culinary lavender', '1 chamomile tea bag', '2 tsp honey'],
    array['Steep the lavender and chamomile in the hot water for 4 minutes.', 'Strain the tea into a mug.', 'Stir in the honey and sip slowly.']),
  (10, 1, 10,
    array['250 ml water', '1 black tea bag', '1 cinnamon stick', 'Juice of ½ blood orange', '1 tsp sugar'],
    array['Simmer the water with the cinnamon stick for 5 minutes.', 'Steep the tea bag in it for 3 minutes.', 'Stir in the orange juice and sugar.']),
  (11, 1, 5,
    array['150 ml cold brew coffee', '2 tbsp pumpkin purée', '50 ml milk', '1 tsp maple syrup', 'Ice cubes'],
    array['Whisk the pumpkin, milk and maple syrup until smooth.', 'Fill a glass with ice and the cold brew.', 'Pour the pumpkin cream on top.']),
  (12, 1, 5,
    array['250 ml milk', '1 tsp rose water', '1 tsp sugar', '1 pinch of cardamom', 'Dried rose petals'],
    array['Warm the milk with the sugar and cardamom.', 'Stir in the rose water.', 'Froth, pour and decorate with rose petals.']),
  (13, 1, 5,
    array['250 ml oat milk', '1 tbsp black sesame paste', '2 tsp honey'],
    array['Warm the oat milk.', 'Whisk in the sesame paste and honey until grey and smooth.', 'Froth and serve hot.']),
  (14, 12, 35,
    array['200 g flour', '150 g pumpkin purée', '100 g sugar', '2 eggs', '80 ml oil', '100 g chocolate chips', '1 tsp cinnamon', '2 tsp baking powder'],
    array['Mix the pumpkin, sugar, eggs and oil.', 'Fold in the flour, cinnamon, baking powder and chocolate chips.', 'Fill 12 muffin cups and bake 20 minutes at 180 °C.']),
  (15, 1, 10,
    array['250 ml milk', '40 g dark chocolate', '1 tsp rose water', 'Dried rose petals'],
    array['Warm the milk and melt the chocolate in it.', 'Stir in the rose water.', 'Pour into a mug and top with rose petals.']),
  (16, 1, 5,
    array['150 ml tonic water', 'Juice of 1 blood orange', '1 tsp honey', 'Ice cubes'],
    array['Stir the honey into the orange juice.', 'Fill a glass with ice and the juice.', 'Top up slowly with tonic water.']),
  (17, 1, 5,
    array['1 shot of espresso', '50 ml milk', '1 tsp lavender syrup'],
    array['Stir the lavender syrup into the espresso.', 'Warm the milk with a little foam.', 'Pour the milk into the espresso in equal parts.']),
  (18, 1, 5,
    array['250 ml milk', '½ tsp turmeric', '½ tsp cinnamon', '2 tsp honey', '1 pinch of black pepper'],
    array['Warm the milk with the turmeric, cinnamon and pepper.', 'Whisk until golden and foamy.', 'Stir in the honey just before drinking.']),
  (19, 8, 50,
    array['200 g butter', '200 g sugar', '4 eggs', '200 g self-raising flour', 'Zest and juice of 2 blood oranges', '1 tsp rose water'],
    array['Beat the butter and sugar, then add the eggs one by one.', 'Fold in the flour, orange zest and rose water.', 'Bake 40 minutes at 175 °C and drizzle with the orange juice.']),
  (20, 1, 5,
    array['1 shot of espresso', '1 tbsp pumpkin purée', '½ tsp cinnamon', '1 tsp brown sugar'],
    array['Warm the pumpkin with the sugar and cinnamon.', 'Pour the espresso over it.', 'Stir well and drink it while it is hot.']);

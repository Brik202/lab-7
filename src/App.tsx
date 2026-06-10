import {
  Alert,
  AppBar,
  Avatar,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  CardMedia,
  Checkbox,
  Chip,
  Container,
  Divider,
  FormControl,
  FormControlLabel,
  FormGroup,
  MenuItem,
  Paper,
  Radio,
  RadioGroup,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  TextField,
  Toolbar,
  Typography,
} from '@mui/material';
import type { ReactElement } from 'react';
import { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  checkQuiz,
  moveSortingItem,
  resetQuiz,
  setMatchingAnswer,
  setSingleAnswer,
  toggleMultipleAnswer,
} from './quizSlice';
import type { AppDispatch, RootState } from './store';

type Page = 'home' | 'table' | 'chart' | 'test' | 'detail';
type Order = 'asc' | 'desc';

type Series = {
  id: string;
  title: string;
  originalTitle: string;
  image: string;
  genre: string;
  country: string;
  year: number;
  seasons: number;
  episodes: number;
  rating: number;
  status: 'Завершён' | 'Идёт' | 'Мини-сериал';
  views: number;
  description: string;
  details: string;
  tags: string[];
};

type ColumnKey = 'title' | 'genre' | 'country' | 'year' | 'seasons' | 'episodes' | 'rating' | 'status';
type ChartMetric = 'rating' | 'views' | 'seasons' | 'episodes' | 'year';
type SortKey = ColumnKey | ChartMetric;

type ColumnDefinition = {
  key: ColumnKey;
  label: string;
  align?: 'left' | 'right' | 'center';
  sortable?: boolean;
};

const asset = (fileName: string): string => `${process.env.PUBLIC_URL}/assets/${fileName}`;

const seriesData: Series[] = [
  {
    id: 'breaking-bad',
    title: 'Breaking Bad',
    originalTitle: 'Breaking Bad',
    image: 'breaking-bad.jpg',
    genre: 'Криминальная драма',
    country: 'США',
    year: 2008,
    seasons: 5,
    episodes: 62,
    rating: 9.5,
    status: 'Завершён',
    views: 94,
    description:
      'История учителя химии Уолтера Уайта, который после тяжёлого диагноза начинает опасный путь в криминальном мире.',
    details:
      'Сериал построен вокруг постепенного изменения героя: от обычного семьянина до человека, который принимает всё более рискованные решения. В центре сюжета — моральный выбор, семья, деньги, власть и последствия каждого поступка.',
    tags: ['драма', 'криминал', 'антигерой'],
  },
  {
    id: 'the-crown',
    title: 'Корона',
    originalTitle: 'The Crown',
    image: 'the-crown.jpg',
    genre: 'Историческая драма',
    country: 'Великобритания',
    year: 2016,
    seasons: 6,
    episodes: 60,
    rating: 8.6,
    status: 'Завершён',
    views: 71,
    description:
      'Историческая драма о жизни британской королевской семьи, политических решениях и личной ответственности монархии.',
    details:
      'Проект показывает, как личная жизнь правителей связана с государственными решениями. Каждая серия раскрывает конфликт между долгом, семьёй, традициями и общественными ожиданиями.',
    tags: ['история', 'политика', 'биография'],
  },
  {
    id: 'dark',
    title: 'Тьма',
    originalTitle: 'Dark',
    image: 'dark.jpg',
    genre: 'Фантастика',
    country: 'Германия',
    year: 2017,
    seasons: 3,
    episodes: 26,
    rating: 8.7,
    status: 'Завершён',
    views: 78,
    description:
      'Запутанная история о времени, исчезновениях детей и тайнах нескольких поколений жителей маленького города Винден.',
    details:
      'Главная особенность сериала — сложная структура повествования. Сюжет связывает семьи, временные линии и повторяющиеся события, постепенно раскрывая причины трагедий прошлого и будущего.',
    tags: ['время', 'тайна', 'фантастика'],
  },
  {
    id: 'stranger-things',
    title: 'Очень странные дела',
    originalTitle: 'Stranger Things',
    image: 'stranger-things.jpg',
    genre: 'Мистика',
    country: 'США',
    year: 2016,
    seasons: 4,
    episodes: 34,
    rating: 8.7,
    status: 'Идёт',
    views: 89,
    description:
      'Мистические события в небольшом городке, исчезновение мальчика и странные явления, которые никто не может объяснить.',
    details:
      'Расследование приводит к секретам лаборатории, параллельному миру и опасности, которая затрагивает всех вокруг. Сериал сочетает приключения, дружбу, ужасы и атмосферу 1980-х годов.',
    tags: ['мистика', 'дружба', 'приключения'],
  },
  {
    id: 'sherlock',
    title: 'Шерлок',
    originalTitle: 'Sherlock',
    image: 'sherlock.jpg',
    genre: 'Детектив',
    country: 'Великобритания',
    year: 2010,
    seasons: 4,
    episodes: 13,
    rating: 9.1,
    status: 'Завершён',
    views: 83,
    description:
      'Современная версия историй о Шерлоке Холмсе: расследования в Лондоне, логика, наблюдательность и быстрые диалоги.',
    details:
      'Каждая серия строится вокруг отдельного дела, но одновременно развивает отношения между Шерлоком, доктором Ватсоном и их противниками. Сериал делает классический детектив динамичным и современным.',
    tags: ['детектив', 'логика', 'Лондон'],
  },
  {
    id: 'game-of-thrones',
    title: 'Игра престолов',
    originalTitle: 'Game of Thrones',
    image: 'game-of-thrones.jpg',
    genre: 'Фэнтези',
    country: 'США',
    year: 2011,
    seasons: 8,
    episodes: 73,
    rating: 9.2,
    status: 'Завершён',
    views: 91,
    description:
      'Эпическая борьба домов, драконы, политические интриги и битва за власть в мире Вестероса.',
    details:
      'Сюжет объединяет несколько линий: борьбу за трон, угрозу с севера и судьбы отдельных героев. В сериале важны союзы, предательство, стратегия и последствия политических решений.',
    tags: ['фэнтези', 'власть', 'интриги'],
  },
  {
    id: 'friends',
    title: 'Друзья',
    originalTitle: 'Friends',
    image: 'friends.png',
    genre: 'Комедия',
    country: 'США',
    year: 1994,
    seasons: 10,
    episodes: 236,
    rating: 8.9,
    status: 'Завершён',
    views: 86,
    description:
      'Комедийный сериал о шести друзьях, их отношениях, работе, взрослении и повседневных ситуациях в Нью-Йорке.',
    details:
      'Проект построен на лёгких диалогах, повторяющихся шутках и узнаваемых характерах. Это пример ситкома, где главная ценность — взаимодействие персонажей и атмосфера дружбы.',
    tags: ['ситком', 'дружба', 'юмор'],
  },
];

const columnDefinitions: ColumnDefinition[] = [
  { key: 'title', label: 'Название', sortable: true },
  { key: 'genre', label: 'Жанр', sortable: true },
  { key: 'country', label: 'Страна', sortable: true },
  { key: 'year', label: 'Год', align: 'center', sortable: true },
  { key: 'seasons', label: 'Сезоны', align: 'center', sortable: true },
  { key: 'episodes', label: 'Серии', align: 'center', sortable: true },
  { key: 'rating', label: 'Рейтинг', align: 'center', sortable: true },
  { key: 'status', label: 'Статус', align: 'center', sortable: true },
];

const metricDefinitions: { key: ChartMetric; label: string }[] = [
  { key: 'rating', label: 'Рейтинг' },
  { key: 'views', label: 'Популярность' },
  { key: 'seasons', label: 'Сезоны' },
  { key: 'episodes', label: 'Серии' },
  { key: 'year', label: 'Год' },
];

const initialVisibleColumns: Record<ColumnKey, boolean> = {
  title: true,
  genre: true,
  country: true,
  year: true,
  seasons: true,
  episodes: true,
  rating: true,
  status: true,
};


type QuizAnswers = RootState['quiz'];

type QuizOption = {
  id: string;
  label: string;
};

type SingleQuizQuestion = {
  id: string;
  type: 'single';
  title: string;
  options: QuizOption[];
  correctAnswer: string;
};

type MultipleQuizQuestion = {
  id: string;
  type: 'multiple';
  title: string;
  options: QuizOption[];
  correctAnswers: string[];
};

type MatchingQuizQuestion = {
  id: string;
  type: 'matching';
  title: string;
  leftItems: QuizOption[];
  rightItems: QuizOption[];
  correctPairs: Record<string, string>;
};

type SortingQuizQuestion = {
  id: string;
  type: 'sorting';
  title: string;
  items: QuizOption[];
  correctOrder: string[];
};

type QuizQuestion = SingleQuizQuestion | MultipleQuizQuestion | MatchingQuizQuestion | SortingQuizQuestion;

const quizQuestions: QuizQuestion[] = [
  {
    id: 'q1',
    type: 'single',
    title: 'Какой сериал относится к жанру «Детектив»?',
    options: [
      { id: 'sherlock', label: 'Шерлок' },
      { id: 'friends', label: 'Друзья' },
      { id: 'dark', label: 'Тьма' },
      { id: 'the-crown', label: 'Корона' },
    ],
    correctAnswer: 'sherlock',
  },
  {
    id: 'q2',
    type: 'multiple',
    title: 'Выберите сериалы, которые имеют статус «Завершён».',
    options: [
      { id: 'breaking-bad', label: 'Breaking Bad' },
      { id: 'stranger-things', label: 'Очень странные дела' },
      { id: 'friends', label: 'Друзья' },
      { id: 'sherlock', label: 'Шерлок' },
    ],
    correctAnswers: ['breaking-bad', 'friends', 'sherlock'],
  },
  {
    id: 'q3',
    type: 'matching',
    title: 'Сопоставьте сериал и страну производства.',
    leftItems: [
      { id: 'dark', label: 'Тьма' },
      { id: 'the-crown', label: 'Корона' },
      { id: 'friends', label: 'Друзья' },
    ],
    rightItems: [
      { id: 'usa', label: 'США' },
      { id: 'uk', label: 'Великобритания' },
      { id: 'germany', label: 'Германия' },
    ],
    correctPairs: {
      dark: 'germany',
      'the-crown': 'uk',
      friends: 'usa',
    },
  },
  {
    id: 'q4',
    type: 'sorting',
    title: 'Расположите сериалы по году выхода от раннего к позднему.',
    items: [
      { id: 'friends', label: 'Друзья — 1994' },
      { id: 'breaking-bad', label: 'Breaking Bad — 2008' },
      { id: 'sherlock', label: 'Шерлок — 2010' },
      { id: 'stranger-things', label: 'Очень странные дела — 2016' },
    ],
    correctOrder: ['friends', 'breaking-bad', 'sherlock', 'stranger-things'],
  },
  {
    id: 'q5',
    type: 'single',
    title: 'У какого сериала больше всего сезонов?',
    options: [
      { id: 'friends', label: 'Друзья' },
      { id: 'breaking-bad', label: 'Breaking Bad' },
      { id: 'dark', label: 'Тьма' },
      { id: 'sherlock', label: 'Шерлок' },
    ],
    correctAnswer: 'friends',
  },
  {
    id: 'q6',
    type: 'sorting',
    title: 'Расположите сериалы по рейтингу от большего к меньшему.',
    items: [
      { id: 'game-of-thrones', label: 'Игра престолов — 9.2' },
      { id: 'friends', label: 'Друзья — 8.9' },
      { id: 'dark', label: 'Тьма — 8.7' },
      { id: 'the-crown', label: 'Корона — 8.6' },
    ],
    correctOrder: ['game-of-thrones', 'friends', 'dark', 'the-crown'],
  },
  {
    id: 'q7',
    type: 'matching',
    title: 'Сопоставьте жанр и подходящий сериал.',
    leftItems: [
      { id: 'fantasy', label: 'Фэнтези' },
      { id: 'mystic', label: 'Мистика' },
      { id: 'science-fiction', label: 'Фантастика' },
    ],
    rightItems: [
      { id: 'dark', label: 'Тьма' },
      { id: 'game-of-thrones', label: 'Игра престолов' },
      { id: 'stranger-things', label: 'Очень странные дела' },
    ],
    correctPairs: {
      fantasy: 'game-of-thrones',
      mystic: 'stranger-things',
      'science-fiction': 'dark',
    },
  },
];

function areEqualSets(first: string[], second: string[]): boolean {
  return first.length === second.length && first.every((item) => second.includes(item));
}

function areEqualArrays(first: string[], second: string[]): boolean {
  return first.length === second.length && first.every((item, index) => item === second[index]);
}

function getQuestionResult(question: QuizQuestion, answers: QuizAnswers): boolean {
  if (question.type === 'single') {
    return answers.singleAnswers[question.id] === question.correctAnswer;
  }

  if (question.type === 'multiple') {
    return areEqualSets(answers.multipleAnswers[question.id] ?? [], question.correctAnswers);
  }

  if (question.type === 'matching') {
    const currentPairs = answers.matchingAnswers[question.id] ?? {};
    return question.leftItems.every((item) => currentPairs[item.id] === question.correctPairs[item.id]);
  }

  return areEqualArrays(answers.sortingAnswers[question.id] ?? [], question.correctOrder);
}

function compareValues(a: Series, b: Series, orderBy: SortKey): number {
  const firstValue = a[orderBy];
  const secondValue = b[orderBy];

  if (typeof firstValue === 'number' && typeof secondValue === 'number') {
    return firstValue - secondValue;
  }

  return String(firstValue).localeCompare(String(secondValue), 'ru');
}

function useFilteredSeries(query: string, genre: string, orderBy: SortKey, order: Order): Series[] {
  return useMemo(() => {
    const preparedQuery = query.trim().toLowerCase();

    return seriesData
      .filter((item) => genre === 'Все жанры' || item.genre === genre)
      .filter((item) => {
        if (!preparedQuery) {
          return true;
        }

        return [item.title, item.originalTitle, item.genre, item.country, item.status]
          .join(' ')
          .toLowerCase()
          .includes(preparedQuery);
      })
      .sort((a, b) => {
        const compareResult = compareValues(a, b, orderBy);
        return order === 'asc' ? compareResult : -compareResult;
      });
  }, [genre, order, orderBy, query]);
}

function Navigation({ activePage, onNavigate }: { activePage: Page; onNavigate: (page: Page) => void }): ReactElement {
  const items: { label: string; page: Page }[] = [
    { label: 'Главная', page: 'home' },
    { label: 'Таблица', page: 'table' },
    { label: 'Диаграмма', page: 'chart' },
    { label: 'Тест', page: 'test' },
  ];

  return (
    <AppBar position="sticky" color="inherit" elevation={0} sx={{ borderBottom: 1, borderColor: 'divider' }}>
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ minHeight: 56 }}>
          <Stack component="nav" direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            {items.map((item) => (
              <Button
                key={item.page}
                variant={activePage === item.page ? 'contained' : 'text'}
                color={activePage === item.page ? 'primary' : 'inherit'}
                onClick={() => onNavigate(item.page)}
              >
                {item.label}
              </Button>
            ))}
          </Stack>
        </Toolbar>
      </Container>
    </AppBar>
  );
}

function PageHeader({ title, subtitle }: { title: string; subtitle?: string }): ReactElement {
  return (
    <Box sx={{ mb: 4, textAlign: 'center' }}>
      <Typography variant="h2" component="h1" sx={{ fontSize: { xs: 34, md: 48 }, mb: subtitle ? 1 : 0 }}>
        {title}
      </Typography>
      {subtitle && (
        <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 760, mx: 'auto', lineHeight: 1.7 }}>
          {subtitle}
        </Typography>
      )}
    </Box>
  );
}

function PageTitle({ children }: { children: string }): ReactElement {
  return (
    <Typography component="h1" variant="h4" sx={{ mb: 3 }}>
      {children}
    </Typography>
  );
}

function FilterControls({
  query,
  genre,
  orderBy,
  order,
  sortOptions,
  onQueryChange,
  onGenreChange,
  onOrderByChange,
  onOrderChange,
}: {
  query: string;
  genre: string;
  orderBy: SortKey;
  order: Order;
  sortOptions: { key: SortKey; label: string }[];
  onQueryChange: (value: string) => void;
  onGenreChange: (value: string) => void;
  onOrderByChange: (value: SortKey) => void;
  onOrderChange: (value: Order) => void;
}): ReactElement {
  const genres = useMemo(() => ['Все жанры', ...Array.from(new Set(seriesData.map((item) => item.genre)))], []);

  return (
    <Paper variant="outlined" sx={{ p: 2, mb: 2, borderRadius: 0 }}>
      <Stack spacing={2}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems={{ xs: 'stretch', md: 'center' }}>
          <Typography variant="subtitle1" sx={{ width: { xs: '100%', md: 130 }, flexShrink: 0 }}>
            Фильтрация
          </Typography>

          <TextField
            size="small"
            label="Поиск"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            fullWidth
          />

          <FormControl size="small" sx={{ minWidth: { xs: '100%', md: 220 } }}>
            <Select value={genre} onChange={(event) => onGenreChange(event.target.value)}>
              {genres.map((item) => (
                <MenuItem key={item} value={item}>
                  {item}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Stack>

        <Divider />

        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems={{ xs: 'stretch', md: 'center' }}>
          <Typography variant="subtitle1" sx={{ width: { xs: '100%', md: 130 }, flexShrink: 0 }}>
            Сортировка
          </Typography>

          <FormControl size="small" sx={{ minWidth: { xs: '100%', md: 220 } }}>
            <Select value={orderBy} onChange={(event) => onOrderByChange(event.target.value as SortKey)}>
              {sortOptions.map((item) => (
                <MenuItem key={item.key} value={item.key}>
                  {item.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: { xs: '100%', md: 220 } }}>
            <Select value={order} onChange={(event) => onOrderChange(event.target.value as Order)}>
              <MenuItem value="asc">По возрастанию</MenuItem>
              <MenuItem value="desc">По убыванию</MenuItem>
            </Select>
          </FormControl>
        </Stack>
      </Stack>
    </Paper>
  );
}

function HeroGallery({ onOpenSeries }: { onOpenSeries: (id: string) => void }): ReactElement {
  const galleryItems = seriesData.slice(0, 4);

  return (
    <Box
      component="section"
      aria-label="Галерея сериалов"
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: '2fr 1fr' },
        gridTemplateRows: { xs: 'repeat(4, 220px)', md: '170px 170px 120px' },
        gridTemplateAreas: {
          xs: '"main" "top" "middle" "wide"',
          md: '"main top" "main middle" "wide wide"',
        },
        gap: 2,
        mb: 5,
      }}
    >
      {galleryItems.map((item, index) => (
        <Card
          key={item.id}
          sx={{
            gridArea: index === 0 ? 'main' : index === 1 ? 'top' : index === 2 ? 'middle' : 'wide',
            position: 'relative',
            overflow: 'hidden',
            minHeight: 120,
          }}
        >
          <CardActionArea
            onClick={() => onOpenSeries(item.id)}
            sx={{ height: '100%', '&:hover img': { transform: 'scale(1.06)' } }}
          >
            <CardMedia
              component="img"
              image={asset(item.image)}
              alt={item.title}
              sx={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.35s ease' }}
            />
            <Box
              sx={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(180deg, rgba(15,23,42,0.05), rgba(15,23,42,0.68))',
              }}
            />
            <Box sx={{ position: 'absolute', left: 20, bottom: 18, right: 20 }}>
              <Typography variant="h5" color="common.white" sx={{ fontWeight: 800 }}>
                {item.title}
              </Typography>
              <Typography variant="body2" color="rgba(255,255,255,0.82)">
                {item.genre} · {item.rating}
              </Typography>
            </Box>
          </CardActionArea>
        </Card>
      ))}
    </Box>
  );
}

function ArticleCard({ article, reversed = false, onOpenSeries }: { article: Series; reversed?: boolean; onOpenSeries: (id: string) => void }): ReactElement {
  const image = (
    <CardActionArea onClick={() => onOpenSeries(article.id)} sx={{ height: '100%' }}>
      <CardMedia
        component="img"
        image={asset(article.image)}
        alt={article.title}
        sx={{
          width: '100%',
          height: { xs: 190, md: 170 },
          objectFit: 'cover',
          borderRadius: 0,
        }}
      />
    </CardActionArea>
  );

  const content = (
    <Stack spacing={1.5} alignItems="flex-start">
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
        <Chip size="small" label={article.genre} color="primary" variant="outlined" />
        <Chip size="small" label={`${article.seasons} сез.`} variant="outlined" />
      </Stack>
      <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.5 }}>
        {article.description}
      </Typography>

      <Button variant="contained" onClick={() => onOpenSeries(article.id)}>
        Подробнее
      </Button>
    </Stack>
  );

  return (
    <Card
      component="article"
      sx={{
        mb: 3,
        border: 1,
        borderColor: 'divider',
        borderRadius: 0,
        boxShadow: 'none',
      }}
    >
      <CardContent sx={{ p: { xs: 2, md: 2 } }}>
        <Typography variant="h5" align="center" gutterBottom>
          {article.title}
        </Typography>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '220px 1fr' },
            gap: 2,
            alignItems: 'start',
          }}
        >
          {reversed ? (
            <>
              {image}
              {content}
            </>
          ) : (
            <>
              {content}
              {image}
            </>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}

function SidebarCard({ item, imageFirst, onOpenSeries }: { item: Series; imageFirst: boolean; onOpenSeries: (id: string) => void }): ReactElement {
  const text = (
    <Box>
      <Typography variant="subtitle1" fontWeight={800} gutterBottom>
        {item.title}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.55, mb: 1.5 }}>
        {item.description}
      </Typography>
      <Button variant="outlined" size="small" onClick={() => onOpenSeries(item.id)}>
        Подробнее
      </Button>
    </Box>
  );

  const image = (
    <Avatar
      src={asset(item.image)}
      alt={item.title}
      onClick={() => onOpenSeries(item.id)}
      sx={{ width: 88, height: 88, border: 1, borderColor: 'divider', cursor: 'pointer' }}
    />
  );

  return (
    <Stack direction="row" spacing={2} alignItems="flex-start" sx={{ py: 1.5 }}>
      {imageFirst ? image : text}
      {imageFirst ? text : image}
    </Stack>
  );
}

function MainContent({ onOpenSeries }: { onOpenSeries: (id: string) => void }): ReactElement {
  return (
    <Box
      component="main"
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', lg: '2fr 1fr' },
        gap: { xs: 3, lg: 4 },
      }}
    >
      <Box component="section" aria-label="Основной контент">
        {seriesData.slice(3, 5).map((article, index) => (
          <ArticleCard key={article.id} article={article} reversed={index % 2 === 1} onOpenSeries={onOpenSeries} />
        ))}
      </Box>

      <Box component="aside" aria-label="Дополнительные материалы">
        <Card sx={{ p: 2.5, height: '100%' }}>
          <Typography variant="h5" gutterBottom>
            Рекомендации
          </Typography>
          <Divider sx={{ mb: 1 }} />
          {seriesData.slice(0, 6).map((item, index) => (
            <Box key={item.id}>
              <SidebarCard item={item} imageFirst={index % 2 === 1} onOpenSeries={onOpenSeries} />
              {index < seriesData.slice(0, 6).length - 1 && <Divider />}
            </Box>
          ))}
        </Card>
      </Box>
    </Box>
  );
}

function HomePage({ onOpenSeries }: { onOpenSeries: (id: string) => void }): ReactElement {
  return (
    <>
      <PageHeader title="Каталог популярных сериалов" />
      <HeroGallery onOpenSeries={onOpenSeries} />
      <MainContent onOpenSeries={onOpenSeries} />
    </>
  );
}

function TablePage({ onOpenSeries }: { onOpenSeries: (id: string) => void }): ReactElement {
  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState('Все жанры');
  const [orderBy, setOrderBy] = useState<ColumnKey>('rating');
  const [order, setOrder] = useState<Order>('desc');
  const [visibleColumns, setVisibleColumns] = useState<Record<ColumnKey, boolean>>(initialVisibleColumns);

  const sortOptions = columnDefinitions.map((column) => ({ key: column.key, label: column.label }));
  const filteredRows = useFilteredSeries(query, genre, orderBy, order);

  const handleSort = (column: ColumnKey): void => {
    const isAsc = orderBy === column && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(column);
  };

  const toggleColumn = (column: ColumnKey): void => {
    const selectedCount = Object.values(visibleColumns).filter(Boolean).length;

    if (visibleColumns[column] && selectedCount === 1) {
      return;
    }

    setVisibleColumns((previous) => ({ ...previous, [column]: !previous[column] }));
  };

  const activeColumns = columnDefinitions.filter((column) => visibleColumns[column.key]);

  return (
    <Box component="main">
      <PageTitle>Таблица сериалов</PageTitle>

      <FilterControls
        query={query}
        genre={genre}
        orderBy={orderBy}
        order={order}
        sortOptions={sortOptions}
        onQueryChange={setQuery}
        onGenreChange={setGenre}
        onOrderByChange={(value) => setOrderBy(value as ColumnKey)}
        onOrderChange={setOrder}
      />

      <Paper variant="outlined" sx={{ p: 2, mb: 2, borderRadius: 0 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems={{ xs: 'stretch', md: 'flex-start' }}>
          <Typography variant="subtitle1" sx={{ width: { xs: '100%', md: 130 }, flexShrink: 0, pt: { md: 0.8 } }}>
            Выбор столбцов
          </Typography>

          <FormGroup row>
            {columnDefinitions.map((column) => (
              <FormControlLabel
                key={column.key}
                control={<Checkbox size="small" checked={visibleColumns[column.key]} onChange={() => toggleColumn(column.key)} />}
                label={column.label}
              />
            ))}
          </FormGroup>
        </Stack>
      </Paper>

      <TableContainer component={Paper} variant="outlined" sx={{ overflowX: 'auto', borderRadius: 0 }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              {activeColumns.map((column) => (
                <TableCell key={column.key} align={column.align ?? 'left'}>
                  {column.sortable ? (
                    <TableSortLabel
                      active={orderBy === column.key}
                      direction={orderBy === column.key ? order : 'asc'}
                      onClick={() => handleSort(column.key)}
                    >
                      {column.label}
                    </TableSortLabel>
                  ) : (
                    column.label
                  )}
                </TableCell>
              ))}
              <TableCell align="center">Действие</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredRows.map((item) => (
              <TableRow key={item.id} hover>
                {activeColumns.map((column) => (
                  <TableCell key={column.key} align={column.align ?? 'left'}>
                    {column.key === 'rating' ? item.rating.toFixed(1) : item[column.key]}
                  </TableCell>
                ))}
                <TableCell align="center">
                  <Button size="small" variant="outlined" onClick={() => onOpenSeries(item.id)}>
                    Открыть
                  </Button>
                </TableCell>
              </TableRow>
            ))}

            {filteredRows.length === 0 && (
              <TableRow>
                <TableCell colSpan={activeColumns.length + 1} align="center" sx={{ py: 4 }}>
                  Ничего не найдено
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}

function DetailPage({ series, onBack }: { series: Series; onBack: () => void }): ReactElement {
  return (
    <Box component="main">
      <Button variant="text" onClick={onBack} sx={{ mb: 2 }}>
        Назад
      </Button>

      <Paper variant="outlined" sx={{ p: 2, borderRadius: 0 }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '320px 1fr' }, gap: 3 }}>
          <Box component="img" src={asset(series.image)} alt={series.title} sx={{ width: '100%', height: 260, objectFit: 'cover' }} />

          <Box>
            <Typography component="h1" variant="h4" sx={{ mb: 1 }}>
              {series.title}
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {series.originalTitle}
            </Typography>

            <TableContainer component={Paper} variant="outlined" sx={{ mb: 2, borderRadius: 0 }}>
              <Table size="small">
                <TableBody>
                  <TableRow>
                    <TableCell>Жанр</TableCell>
                    <TableCell>{series.genre}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Страна</TableCell>
                    <TableCell>{series.country}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Год</TableCell>
                    <TableCell>{series.year}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Сезоны</TableCell>
                    <TableCell>{series.seasons}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Серии</TableCell>
                    <TableCell>{series.episodes}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Рейтинг</TableCell>
                    <TableCell>{series.rating.toFixed(1)}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Статус</TableCell>
                    <TableCell>{series.status}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>

            <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.6 }}>
              {series.details}
            </Typography>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
}

function ChartPage(): ReactElement {
  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState('Все жанры');
  const [metric, setMetric] = useState<ChartMetric>('views');
  const [orderBy, setOrderBy] = useState<SortKey>('views');
  const [order, setOrder] = useState<Order>('desc');

  const sortOptions: { key: SortKey; label: string }[] = [
    { key: 'title', label: 'Название' },
    { key: 'genre', label: 'Жанр' },
    { key: 'country', label: 'Страна' },
    { key: 'year', label: 'Год' },
    { key: 'seasons', label: 'Сезоны' },
    { key: 'episodes', label: 'Серии' },
    { key: 'rating', label: 'Рейтинг' },
    { key: 'status', label: 'Статус' },
    { key: 'views', label: 'Популярность' },
  ];

  const filteredRows = useFilteredSeries(query, genre, orderBy, order);
  const values = filteredRows.map((item) => Number(item[metric]));
  const maxValue = Math.max(...values, 1);
  const minValue = metric === 'year' && values.length > 0 ? Math.min(...values) : 0;
  const chartRange = Math.max(maxValue - minValue, 1);
  const middleValue = minValue + chartRange / 2;
  const metricLabel = metricDefinitions.find((item) => item.key === metric)?.label ?? 'Показатель';

  const formatValue = (value: number): string => (metric === 'rating' ? value.toFixed(1) : String(Math.round(value)));

  return (
    <Box component="main">
      <PageTitle>Диаграмма</PageTitle>

      <FilterControls
        query={query}
        genre={genre}
        orderBy={orderBy}
        order={order}
        sortOptions={sortOptions}
        onQueryChange={setQuery}
        onGenreChange={setGenre}
        onOrderByChange={setOrderBy}
        onOrderChange={setOrder}
      />

      <Paper variant="outlined" sx={{ p: 2, mb: 2, borderRadius: 0 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems={{ xs: 'stretch', md: 'center' }}>
          <Typography variant="subtitle1" sx={{ width: { xs: '100%', md: 130 }, flexShrink: 0 }}>
            Показатель
          </Typography>

          <FormControl size="small" sx={{ minWidth: { xs: '100%', md: 240 } }}>
            <Select value={metric} onChange={(event) => setMetric(event.target.value as ChartMetric)}>
              {metricDefinitions.map((item) => (
                <MenuItem key={item.key} value={item.key}>
                  {item.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Stack>
      </Paper>

      <Paper variant="outlined" sx={{ p: 2, borderRadius: 0 }}>
        <Typography component="h2" variant="h6" sx={{ mb: 2 }}>
          {metricLabel}
        </Typography>

        {filteredRows.length > 0 ? (
          <Box sx={{ overflowX: 'auto' }}>
            <Box
              sx={{
                minWidth: Math.max(620, filteredRows.length * 95),
                display: 'grid',
                gridTemplateColumns: '58px 1fr',
                gridTemplateRows: '280px auto',
              }}
            >
              <Stack justifyContent="space-between" alignItems="flex-end" sx={{ pr: 1, pb: '26px' }}>
                <Typography variant="caption">{formatValue(maxValue)}</Typography>
                <Typography variant="caption">{formatValue(middleValue)}</Typography>
                <Typography variant="caption">{formatValue(minValue)}</Typography>
              </Stack>

              <Box
                sx={{
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'flex-end',
                  gap: 2,
                  px: 2,
                  borderLeft: 1,
                  borderBottom: 1,
                  borderColor: 'text.primary',
                  height: 280,
                }}
              >
                {filteredRows.map((item) => {
                  const value = Number(item[metric]);
                  const preparedHeight = ((value - minValue) / chartRange) * 100;
                  const height = Math.max(4, Math.min(100, preparedHeight));

                  return (
                    <Box
                      key={item.id}
                      sx={{
                        flex: 1,
                        minWidth: 70,
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'flex-end',
                        alignItems: 'center',
                      }}
                    >
                      <Typography variant="caption" sx={{ mb: 0.5 }}>
                        {formatValue(value)}
                      </Typography>
                      <Box
                        sx={{
                          width: 38,
                          height: `${height}%`,
                          border: 1,
                          borderColor: 'text.primary',
                          bgcolor: 'grey.200',
                        }}
                      />
                    </Box>
                  );
                })}
              </Box>

              <Typography variant="caption" sx={{ pr: 1, pt: 1, textAlign: 'right' }}>
                Y: {metricLabel}
              </Typography>

              <Stack direction="row" spacing={2} sx={{ px: 2, pt: 1, borderLeft: 1, borderColor: 'transparent' }}>
                {filteredRows.map((item) => (
                  <Typography
                    key={item.id}
                    variant="caption"
                    sx={{ flex: 1, minWidth: 70, textAlign: 'center', lineHeight: 1.2 }}
                  >
                    {item.title}
                  </Typography>
                ))}
              </Stack>
            </Box>

            <Typography variant="caption" display="block" sx={{ mt: 1, textAlign: 'center' }}>
              X: название сериала
            </Typography>
          </Box>
        ) : (
          <Typography>Ничего не найдено</Typography>
        )}
      </Paper>
    </Box>
  );
}


function SingleQuestionBlock({ question, answers }: { question: SingleQuizQuestion; answers: QuizAnswers }): ReactElement {
  const dispatch = useDispatch<AppDispatch>();

  return (
    <RadioGroup
      value={answers.singleAnswers[question.id] ?? ''}
      onChange={(event) => dispatch(setSingleAnswer({ questionId: question.id, answerId: event.target.value }))}
    >
      {question.options.map((option) => (
        <FormControlLabel key={option.id} value={option.id} control={<Radio size="small" />} label={option.label} />
      ))}
    </RadioGroup>
  );
}

function MultipleQuestionBlock({ question, answers }: { question: MultipleQuizQuestion; answers: QuizAnswers }): ReactElement {
  const dispatch = useDispatch<AppDispatch>();
  const selectedAnswers = answers.multipleAnswers[question.id] ?? [];

  return (
    <FormGroup>
      {question.options.map((option) => (
        <FormControlLabel
          key={option.id}
          control={
            <Checkbox
              size="small"
              checked={selectedAnswers.includes(option.id)}
              onChange={() => dispatch(toggleMultipleAnswer({ questionId: question.id, answerId: option.id }))}
            />
          }
          label={option.label}
        />
      ))}
    </FormGroup>
  );
}

function MatchingQuestionBlock({ question, answers }: { question: MatchingQuizQuestion; answers: QuizAnswers }): ReactElement {
  const dispatch = useDispatch<AppDispatch>();
  const currentPairs = answers.matchingAnswers[question.id] ?? {};

  return (
    <Stack spacing={1.5}>
      {question.leftItems.map((leftItem) => (
        <Stack key={leftItem.id} direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ xs: 'stretch', sm: 'center' }}>
          <Typography sx={{ width: { xs: '100%', sm: 220 }, flexShrink: 0 }}>{leftItem.label}</Typography>
          <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 260 } }}>
            <Select
              value={currentPairs[leftItem.id] ?? ''}
              displayEmpty
              onChange={(event) =>
                dispatch(
                  setMatchingAnswer({
                    questionId: question.id,
                    leftId: leftItem.id,
                    rightId: event.target.value,
                  })
                )
              }
            >
              <MenuItem value="">Выберите ответ</MenuItem>
              {question.rightItems.map((rightItem) => (
                <MenuItem key={rightItem.id} value={rightItem.id}>
                  {rightItem.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Stack>
      ))}
    </Stack>
  );
}

function SortingQuestionBlock({ question, answers }: { question: SortingQuizQuestion; answers: QuizAnswers }): ReactElement {
  const dispatch = useDispatch<AppDispatch>();
  const currentOrder = answers.sortingAnswers[question.id] ?? question.items.map((item) => item.id);
  const itemsById = new Map(question.items.map((item) => [item.id, item.label]));

  return (
    <Stack spacing={1}>
      {currentOrder.map((itemId, index) => (
        <Paper key={itemId} variant="outlined" sx={{ p: 1.25, borderRadius: 0 }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems={{ xs: 'stretch', sm: 'center' }}>
            <Typography sx={{ flexGrow: 1 }}>
              {index + 1}. {itemsById.get(itemId)}
            </Typography>
            <Stack direction="row" spacing={1}>
              <Button
                size="small"
                variant="outlined"
                disabled={index === 0}
                onClick={() => dispatch(moveSortingItem({ questionId: question.id, itemId, direction: 'up' }))}
              >
                Вверх
              </Button>
              <Button
                size="small"
                variant="outlined"
                disabled={index === currentOrder.length - 1}
                onClick={() => dispatch(moveSortingItem({ questionId: question.id, itemId, direction: 'down' }))}
              >
                Вниз
              </Button>
            </Stack>
          </Stack>
        </Paper>
      ))}
    </Stack>
  );
}

function QuizQuestionCard({
  question,
  index,
  answers,
}: {
  question: QuizQuestion;
  index: number;
  answers: QuizAnswers;
}): ReactElement {
  const isCorrect = getQuestionResult(question, answers);

  return (
    <Paper variant="outlined" sx={{ p: 2, borderRadius: 0 }}>
      <Typography component="h2" variant="h6" sx={{ mb: 2 }}>
        {index + 1}. {question.title}
      </Typography>

      {question.type === 'single' && <SingleQuestionBlock question={question} answers={answers} />}
      {question.type === 'multiple' && <MultipleQuestionBlock question={question} answers={answers} />}
      {question.type === 'matching' && <MatchingQuestionBlock question={question} answers={answers} />}
      {question.type === 'sorting' && <SortingQuestionBlock question={question} answers={answers} />}

      {answers.isChecked && (
        <Alert severity={isCorrect ? 'success' : 'error'} sx={{ mt: 2 }}>
          {isCorrect ? 'Ответ засчитан.' : 'Ответ неверный.'}
        </Alert>
      )}
    </Paper>
  );
}

function TestPage(): ReactElement {
  const dispatch = useDispatch<AppDispatch>();
  const answers = useSelector((state: RootState) => state.quiz);
  const score = quizQuestions.filter((question) => getQuestionResult(question, answers)).length;

  return (
    <Box component="main">
      <PageTitle>Тест по сериалам</PageTitle>

      <Paper variant="outlined" sx={{ p: 2, mb: 2, borderRadius: 0 }}>
        <Typography variant="body1">
          В тесте используются вопросы с выбором одного ответа, выбором нескольких ответов, сопоставлением и сортировкой.
        </Typography>
      </Paper>

      <Stack spacing={2}>
        {quizQuestions.map((question, index) => (
          <QuizQuestionCard key={question.id} question={question} index={index} answers={answers} />
        ))}
      </Stack>

      <Paper variant="outlined" sx={{ p: 2, mt: 2, borderRadius: 0 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="space-between" alignItems={{ xs: 'stretch', sm: 'center' }}>
          <Typography variant="h6">
            Результат: {answers.isChecked ? `${score} из ${quizQuestions.length}` : 'тест не проверен'}
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
            <Button variant="contained" onClick={() => dispatch(checkQuiz())}>
              Проверить
            </Button>
            <Button variant="outlined" onClick={() => dispatch(resetQuiz())}>
              Сбросить
            </Button>
          </Stack>
        </Stack>
      </Paper>
    </Box>
  );
}

function Footer(): ReactElement {
  return (
    <Box component="footer" sx={{ mt: 6, py: 3, borderTop: 1, borderColor: 'divider' }}>
      <Container maxWidth="lg">
        <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={1}>
          <Typography variant="body2" color="text.secondary">
            © 2026 · Сайт сделал Боровой Димитрий
          </Typography>
          <Typography variant="body2" color="text.secondary">
            React · TypeScript · MUI · Redux
          </Typography>
        </Stack>
      </Container>
    </Box>
  );
}

export default function App(): ReactElement {
  const [activePage, setActivePage] = useState<Page>('home');
  const [selectedSeriesId, setSelectedSeriesId] = useState<string>(seriesData[0].id);
  const [previousPage, setPreviousPage] = useState<Page>('home');

  const selectedSeries = seriesData.find((item) => item.id === selectedSeriesId) ?? seriesData[0];

  const handleNavigate = (page: Page): void => {
    setActivePage(page);
  };

  const handleOpenSeries = (id: string): void => {
    setSelectedSeriesId(id);
    setPreviousPage(activePage === 'detail' ? previousPage : activePage);
    setActivePage('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackFromDetail = (): void => {
    setActivePage(previousPage === 'detail' ? 'home' : previousPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <Navigation activePage={activePage} onNavigate={handleNavigate} />

      <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
        {activePage === 'home' && <HomePage onOpenSeries={handleOpenSeries} />}
        {activePage === 'table' && <TablePage onOpenSeries={handleOpenSeries} />}
        {activePage === 'chart' && <ChartPage />}
        {activePage === 'test' && <TestPage />}
        {activePage === 'detail' && <DetailPage series={selectedSeries} onBack={handleBackFromDetail} />}
      </Container>

      <Footer />
    </Box>
  );
}

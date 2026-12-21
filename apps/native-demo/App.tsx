import { LiveStudio, preview } from './Studio';
import { useRef, useState, type ReactNode } from 'react';
import { StatusBar } from 'expo-status-bar';
import { ScrollView, StyleSheet, Text, View, useColorScheme, type HostInstance } from 'react-native';
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { BlurView } from 'expo-blur';
import { useFonts } from 'expo-font';
import {
  Accordion,
  AppBar,
  AccountNumberField,
  AutoForm,
  AmountField,
  Banner,
  DatePicker,
  CopyField,
  BankCard,
  BottomSheet,
  Breadcrumbs,
  Button,
  CardStack,
  DetailRow,
  Dialog,
  Drawer,
  FileUpload,
  ListGroup,
  ListItem,
  Menu,
  NumberStepper,
  PromoBanner,
  Receipt,
  ResendTimer,
  RollingAmount,
  OtpField,
  Pagination,
  PhoneField,
  PinPad,
  SearchField,
  Select,
  Sidebar,
  SlideToConfirm,
  Slider,
  SnackbarProvider,
  Sparkline,
  StatCard,
  StepIndicator,
  SuccessCheck,
  TabBar,
  Stagger,
  Surface,
  Switch,
  Tabs,
  TextArea,
  Tooltip,
  TextField,
  Timeline,
  ThemeProvider,
  TransactionRow,
  defineFields,
  foundations,
  palette,
  themes,
  useSnackbar,
  useTheme,
  type ColorScheme,
} from '@moksha-ui/core';

const { space, typography } = foundations;

const addPayee = defineFields([
  { name: 'name', type: 'text', label: 'Payee name', required: true },
  { name: 'account', type: 'account', label: 'Account number', required: true },
  { name: 'confirm', type: 'account', label: 'Confirm account number', required: true, matches: 'account' },
  { name: 'amount', type: 'amount', label: 'Amount', required: true, max: 200000 },
]);

function Section({ title, children }: { title: string; children: ReactNode }) {
  const theme = useTheme();
  return (
    <View style={styles.section}>
      <Text style={[styles.label, { color: theme.colors.textMuted, fontFamily: theme.nativeFonts?.medium }]}>
        {title}
      </Text>
      <View style={styles.row}>{children}</View>
    </View>
  );
}

const tap = () => {};

function Lists() {
  return (
    <Section title="Lists">
      <View style={[styles.form, { flex: 1 }]}>
        <StatCard label="Spent this month" value="₹ 42,180" change="12.4%" trend="up" upIsGood={false} caption="vs October" />
        <Tabs
          accessibilityLabel="Account activity"
          items={[
            {
              value: 'activity',
              label: 'Activity',
              content: (
                <ListGroup>
                  <TransactionRow name="Swiggy" amount={486} direction="debit" method="UPI" time="Today, 1:24 pm" onPress={tap} />
                  <TransactionRow name="Ravi Kumar" amount={1200} direction="debit" method="UPI" time="11:05 am" status="pending" onPress={tap} />
                  <TransactionRow name="Moksha Labs" amount={102400} direction="credit" method="Salary" time="1 Nov" onPress={tap} />
                </ListGroup>
              ),
            },
            {
              value: 'receipt',
              label: 'Receipt',
              content: (
                <ListGroup title="Payment details">
                  <DetailRow label="Paid to" value="Swiggy" />
                  <DetailRow label="Amount" value="₹ 486.00" />
                  <DetailRow label="UTR" value="4021 8876 1290" />
                </ListGroup>
              ),
            },
            {
              value: 'settings',
              label: 'Settings',
              content: (
                <ListGroup title="Security" footer="App lock asks for your device PIN each time you open the app.">
                  <ListItem title="App lock" trailing={<Switch accessibilityLabel="App lock" defaultChecked />} />
                  <ListItem title="Language" trailing="English" onPress={tap} />
                </ListGroup>
              ),
            },
          ]}
        />
        <Accordion
          items={[
            { value: 'limit', title: 'What is my daily UPI limit?', content: 'You can send up to ₹ 1,00,000 a day over UPI.' },
            { value: 'fees', title: 'Are there any fees?', content: 'No. UPI payments from your account are free.' },
          ]}
        />
      </View>
    </Section>
  );
}

function Flows() {
  return (
    <Section title="Flows">
      <View style={[styles.form, { flex: 1 }]}>
        <StepIndicator steps={['PAN', 'Aadhaar', 'Selfie', 'Done']} current={1} accessibilityLabel="KYC progress" />
        <Timeline
          items={[
            { title: 'Payment started', time: '1:24:03 pm', status: 'complete' },
            { title: 'Debited from Savings •• 4821', time: '1:24:05 pm', status: 'complete' },
            { title: 'Sending to Swiggy', description: 'Usually takes a few seconds', status: 'current' },
            { title: 'Credited to Swiggy', status: 'upcoming' },
          ]}
        />
        {/* No clipboard module in this demo, so the value is long-press selectable */}
        <CopyField label="UPI ID" value="shivastu@moksha" />
        <ResendTimer seconds={30} onResend={() => new Promise((resolve) => setTimeout(resolve, 600))} />
      </View>
    </Section>
  );
}

function Entry() {
  const [pin, setPin] = useState('');
  return (
    <Section title="Entry">
      <View style={[styles.form, { flex: 1, alignItems: 'stretch' }]}>
        <View style={{ alignItems: 'center' }}>
          <SuccessCheck accessibilityLabel="Payment successful" />
        </View>
        <NumberStepper label="EMI tenure" defaultValue={6} min={3} max={24} step={3} format={(months) => `${months} months`} />
        <TextArea label="Note for payee" placeholder="What is this payment for?" maxLength={120} />
        <PinPad label="Enter UPI PIN" value={pin} onValueChange={setPin} onComplete={() => setPin('')} />
      </View>
    </Section>
  );
}

// Demo icons drawn with plain views; an app would pass its own icon set
const shape = (round: number) => (color: string) => <View style={{ width: 20, height: 20, borderRadius: round, borderWidth: 2, borderColor: color }} />;

function Navigation() {
  return (
    <Section title="Navigation">
      <View style={[styles.form, { flex: 1 }]}>
        <AppBar title="Statements" subtitle="Savings •• 4821" onBack={tap} />
        <Breadcrumbs items={[{ label: 'Home', onPress: tap }, { label: 'Accounts', onPress: tap }, { label: 'Savings', onPress: tap }, { label: 'Statements', onPress: tap }, { label: 'October 2026' }]} />
        <Pagination pageCount={12} defaultPage={4} />
        <TabBar
          items={[
            { value: 'home', label: 'Home', icon: shape(5) },
            { value: 'cards', label: 'Cards', icon: shape(3) },
            { value: 'pay', label: 'Pay', icon: shape(10), badge: 2 },
            { value: 'profile', label: 'Profile', icon: shape(10) },
          ]}
        />
      </View>
    </Section>
  );
}

function Money() {
  const [sip, setSip] = useState(5000);
  return (
    <Section title="Money">
      <View style={[styles.form, { flex: 1 }]}>
        <Slider label="Monthly SIP" min={500} max={50000} step={500} value={sip} onValueChange={setSip} format={(n) => `₹ ${n.toLocaleString('en-IN')}`} />
        <Sparkline data={[920, 1100, 860, 1340, 1210, 1480, 1510]} upIsGood={false} width={280} height={48} accessibilityLabel="Spending this week, rising" />
        <SlideToConfirm label="Slide to pay ₹ 486" pendingLabel="Paying" doneLabel="Paid ₹ 486" onConfirm={() => new Promise((resolve) => setTimeout(resolve, 1200))} />
        <Receipt status="success" amount={486} title="Paid to Swiggy" subtitle="17 Nov 2026, 1:24 pm" details={[{ label: 'UTR', value: '4021 8876 1290' }, { label: 'From', value: 'Savings •• 4821' }]} />
      </View>
    </Section>
  );
}

function Floating() {
  const anchor = useRef<HostInstance>(null);
  const [menu, setMenu] = useState(false);
  const [drawer, setDrawer] = useState(false);
  return (
    <Section title="Floating">
      <View ref={anchor}>
        <Tooltip label="Card actions">
          <Button variant="secondary" onPress={() => setMenu(true)}>
            Card actions
          </Button>
        </Tooltip>
      </View>
      <Menu
        anchor={anchor}
        open={menu}
        onClose={() => setMenu(false)}
        accessibilityLabel="Card actions"
        items={[
          { label: 'Freeze card', onSelect: tap },
          { label: 'Set limits', onSelect: tap },
          { label: 'Block card', tone: 'danger', onSelect: tap },
        ]}
      />
      <Button variant="secondary" onPress={() => setDrawer(true)}>
        Filters
      </Button>
      <Drawer open={drawer} onClose={() => setDrawer(false)} title="Filters" actions={<Button onPress={() => setDrawer(false)}>Show results</Button>}>
        Pick categories and a date range.
      </Drawer>
    </Section>
  );
}

function Shell() {
  return (
    <Section title="App shell">
      <View style={[styles.form, { flex: 1 }]}>
        <Select label="Bank" placeholder="Choose a bank" options={[{ value: 'hdfc', label: 'HDFC Bank' }, { value: 'icici', label: 'ICICI Bank' }, { value: 'sbi', label: 'State Bank of India' }]} />
        <CardStack
          cards={[
            { key: 'brand', label: 'Moksha •• 4821', card: <BankCard last4="4821" holder="Shivastu Shrivastava" expiry="08/29" interactive={false} /> },
            { key: 'metal', label: 'Moksha Metal •• 2290', card: <BankCard last4="2290" holder="Shivastu Shrivastava" expiry="11/30" finish="metal" label="Moksha Metal" interactive={false} /> },
          ]}
        />
        <View style={{ height: 300 }}>
          <Sidebar sections={[{ items: [{ value: 'home', label: 'Home' }, { value: 'cards', label: 'Cards' }] }, { title: 'Money', items: [{ value: 'requests', label: 'Requests', count: 3 }] }]} />
        </View>
      </View>
    </Section>
  );
}

function Pickers() {
  return (
    <Section title="Pickers">
      <View style={[styles.form, { flex: 1 }]}>
        <DatePicker label="Transfer date" min="2026-11-17" helperText="Scheduled transfers go out at 9 am" />
        {/* This demo has no document picker module, so it returns a sample file */}
        <FileUpload
          label="PAN card"
          accept=".pdf,image/*"
          maxSize={5 * 1024 * 1024}
          hint="PDF or a photo, up to 5 MB"
          onPick={async () => [{ name: 'pan-card.pdf', size: 214 * 1024, type: 'application/pdf', uri: 'file:///pan-card.pdf' }]}
        />
      </View>
    </Section>
  );
}

function Overlays() {
  const snackbar = useSnackbar();
  const [dialog, setDialog] = useState(false);
  const [sheet, setSheet] = useState(false);
  return (
    <Section title="Overlays">
      <View style={{ width: '100%', gap: space.md }}>
        <PromoBanner
          eyebrow="Travel card"
          title="Pay abroad with zero forex markup"
          action={{ label: 'Get the card', onPress: () => {} }}
        />
        <Banner tone="warning" title="KYC pending" action={{ label: 'Complete KYC', onPress: () => {} }}>
          Finish it to keep using your card.
        </Banner>
      </View>
      <Button variant="secondary" onPress={() => setDialog(true)}>
        Block card
      </Button>
      <Button variant="secondary" onPress={() => setSheet(true)}>
        Pay from
      </Button>
      <Button
        variant="secondary"
        onPress={() => snackbar.show({ message: 'Payee deleted', action: { label: 'Undo', onPress: () => {} } })}
      >
        Delete payee
      </Button>
      <Dialog
        open={dialog}
        onClose={() => setDialog(false)}
        title="Block your card?"
        actions={
          <>
            <Button variant="ghost" onPress={() => setDialog(false)}>
              Cancel
            </Button>
            <Button
              onPress={() => {
                setDialog(false);
                snackbar.show('Card blocked');
              }}
            >
              Block card
            </Button>
          </>
        }
      >
        Payments and withdrawals stop right away.
      </Dialog>
      <BottomSheet open={sheet} onClose={() => setSheet(false)} title="Pay from">
        {['Savings •• 4821', 'Salary •• 1034'].map((name) => (
          <Button key={name} fullWidth variant="secondary" onPress={() => setSheet(false)}>
            {name}
          </Button>
        ))}
      </BottomSheet>
    </Section>
  );
}

export default function App() {
  const system = useColorScheme();
  const [scheme, setScheme] = useState<ColorScheme>(system === 'dark' ? 'dark' : 'light');
  const [paying, setPaying] = useState(false);
  const [fontsLoaded] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold });

  if (preview) return <LiveStudio settings={preview} />;
  if (!fontsLoaded) {
    return null;
  }

  const pay = () => {
    setPaying(true);
    setTimeout(() => setPaying(false), 1500);
  };

  return (
    <ThemeProvider colorScheme={scheme} fonts={typography.fontFamily.native} blurView={BlurView}>
      <SnackbarProvider>
        <ScrollView
          style={{ backgroundColor: themes[scheme].colors.background }}
          contentContainerStyle={styles.content}
        >
          <Text style={[styles.title, { color: themes[scheme].colors.text }]}>Moksha UI</Text>
          <Text style={[styles.subtitle, { color: themes[scheme].colors.textMuted }]}>
            Same components and tokens as the web, rendered with React Native.
          </Text>

          <Stagger>
            <BankCard last4="4821" holder="Shivastu Shrivastava" expiry="08/29" finish="midnight" />
            <View style={styles.backdrop}>
              <View style={[styles.blob, { backgroundColor: palette.red[300], top: -30, left: -20 }]} />
              <View style={[styles.blob, { backgroundColor: palette.brand[500], top: 10, right: -30 }]} />
              <View style={[styles.blob, { backgroundColor: palette.green[300], bottom: -40, left: 90 }]} />
              <Surface variant="glass" padding="xl" radius="xl">
                <Text style={[styles.label, { color: themes[scheme].colors.textMuted }]}>Card balance</Text>
                <RollingAmount value={24580} size="lg" />
              </Surface>
            </View>

            <Section title="Variants">
              <Button variant="primary">Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="ghost">Ghost</Button>
            </Section>

            <Section title="Sizes">
              <Button size="sm">Small</Button>
              <Button size="md">Medium</Button>
              <Button size="lg">Large</Button>
            </Section>

            <Section title="States">
              <Button loading>Paying</Button>
              <Button disabled>Disabled</Button>
            </Section>

            <View style={styles.form}>
              <Text style={[styles.label, { color: themes[scheme].colors.textMuted }]}>Inputs</Text>
              <SearchField label="Search transactions" placeholder="Search merchants or UPI IDs" />
              <TextField label="Full name" placeholder="As on your PAN card" helperText="We use this on your card" />
              <PhoneField label="Mobile number" />
              <AmountField label="Amount" helperText="Max ₹ 50,00,000 per day" />
              <AccountNumberField label="Account number" />
              <OtpField label="Enter OTP" />
              <TextField label="Glass field" variant="glass" placeholder="Over the backdrop" />
            </View>

            <View style={styles.form}>
              <Text style={[styles.label, { color: themes[scheme].colors.textMuted }]}>AutoForm</Text>
              <AutoForm
                fields={addPayee}
                submitLabel="Add payee"
                onSubmit={async (values) => {
                  await new Promise((resolve) => setTimeout(resolve, 800));
                  console.log(values);
                }}
              />
            </View>

            <Overlays />

            <Lists />

            <Flows />

            <Entry />

            <Navigation />

            <Money />

            <Floating />

            <Shell />

            <Pickers />

            <Section title="Try it">
              <Button fullWidth loading={paying} onPress={pay}>
                {paying ? 'Paying' : 'Pay now'}
              </Button>
              <Button
                fullWidth
                variant="secondary"
                onPress={() => setScheme(scheme === 'light' ? 'dark' : 'light')}
              >
                {`Switch to ${scheme === 'light' ? 'dark' : 'light'} mode`}
              </Button>
            </Section>
          </Stagger>
        </ScrollView>
      </SnackbarProvider>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  content: { padding: space.xl, paddingTop: 72, gap: space.xl },
  title: { fontFamily: typography.fontFamily.native.semibold, fontSize: typography.textStyles.heading.fontSize },
  subtitle: { fontFamily: typography.fontFamily.native.regular, fontSize: typography.textStyles.bodySmall.fontSize, marginTop: -space.md },
  section: { gap: space.sm },
  label: { fontSize: typography.textStyles.caption.fontSize, textTransform: 'uppercase', letterSpacing: typography.letterSpacing.wide },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  form: { gap: space.lg },
  backdrop: { padding: space.xl, borderRadius: foundations.radius.xl, overflow: 'hidden' },
  blob: { position: 'absolute', width: 160, height: 160, borderRadius: 80, opacity: 0.9 },
});

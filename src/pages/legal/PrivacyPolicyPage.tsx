import { Link } from 'react-router-dom';
import { LEGAL_EFFECTIVE_DATE } from '../../lib/legal';
import { Callout, ContactLine, ExternalLink, LegalDocument, List, Section, Strong, SubSection } from './LegalLayout';

export function PrivacyPolicyPage() {
  return (
    <LegalDocument
      title="Privacy Policy"
      effectiveDate={LEGAL_EFFECTIVE_DATE}
      intro={
        <>
          <p>
            LedgerBot (“LedgerBot”, “we”, “us”) is a personal-finance tool, operated by an independent developer, that
            reads bank transaction alerts from your Gmail inbox, turns them into a list of transactions, and lets you
            categorize them on the web or through a Telegram bot. This policy explains what information we collect, how we
            use and share it, how long we keep it, and the choices you have.
          </p>
          <Callout>
            <Strong>In short:</Strong> Gmail access is read-only and is used only to find bank transaction alerts. We
            don’t store your emails. We store only the transaction details extracted from them. We never sell your data,
            never use it for advertising, and never use Gmail data to train AI models. You can disconnect Gmail or
            Telegram at any time, and you can ask us to delete your account and all of its data.
          </Callout>
        </>
      }
    >
      <Section id="information-we-collect" title="1. Information we collect">
        <SubSection title="Account information">
          <p>
            When you register, we collect your <Strong>name</Strong>, <Strong>email address</Strong> and a{' '}
            <Strong>password</Strong>. Your password is stored only as a one-way (bcrypt) hash. We cannot see or recover
            it.
          </p>
        </SubSection>

        <SubSection title="Gmail data (only if you connect Gmail)">
          <p>
            If you choose to connect Gmail, you grant LedgerBot the{' '}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-sm dark:bg-slate-800">gmail.readonly</code> permission
            through Google’s consent screen. LedgerBot cannot send, delete, modify or label your email. With this
            permission we access:
          </p>
          <List>
            <li>
              <Strong>New messages</Strong> that arrive after you connect, and messages within a date range that you
              explicitly ask LedgerBot to fetch.
            </li>
            <li>
              For each of those messages, its <Strong>sender, subject, body and received time</Strong>, which we use only
              to decide whether it is a bank transaction alert and, if it is, to extract the transaction.
            </li>
            <li>
              Your <Strong>Gmail address</Strong> (shown on the Integrations page) and Gmail’s sync position, so we
              only look at new messages.
            </li>
          </List>
          <p>
            We also store the <Strong>OAuth refresh token</Strong> that Google issues, which lets LedgerBot keep
            checking for new alerts until you disconnect. We do <Strong>not</Strong> store the content of your emails.
          </p>
        </SubSection>

        <SubSection title="Transaction data">
          <p>
            For each bank alert we recognize, we store the extracted <Strong>amount, currency, date and time, merchant
            or counterparty, the bank’s narration text, transaction type, a reference identifier</Strong> used to avoid
            duplicates, and the <Strong>category</Strong> and categorization status that you or the app assign. We also
            store the categories you create.
          </p>
        </SubSection>

        <SubSection title="Telegram data (only if you link the bot)">
          <p>
            If you link our Telegram bot, we store your Telegram <Strong>chat ID</Strong> so the bot can message you. We
            process the messages you send to the bot (such as <code>/start</code>, linking codes and category choices)
            only to link your account and record your choices. The bot sends you messages containing transaction details
            (for example amount, merchant and date) so you can categorize them.
          </p>
        </SubSection>

        <SubSection title="Technical information">
          <List>
            <li>
              Your browser stores your sign-in token and your light/dark theme preference in local storage. LedgerBot
              does not use cookies, analytics or advertising trackers.
            </li>
            <li>
              Our servers keep operational logs (for example request times, error details and the IP address that made
              a request) to keep the service secure and working. Logs may include transaction details such as amounts
              and merchants, but never the content of your emails.
            </li>
          </List>
        </SubSection>
      </Section>

      <Section id="how-we-use-gmail-data" title="2. How we use Gmail data">
        <p>When LedgerBot checks your inbox, it does the following for each new message:</p>
        <List>
          <li>
            It reads the sender. If the message does not appear to come from a bank, it is discarded immediately. Its
            content is not stored, logged or sent anywhere.
          </li>
          <li>
            If the message appears to come from a bank, the sender and body are sent to{' '}
            <Strong>Google’s Gemini API</Strong>, which extracts the transaction details listed above. Only those
            extracted details are saved. The email itself is not.
          </li>
          <li>
            If a matching transaction is already saved, nothing new is stored. Otherwise the transaction is added to your
            dashboard and, if you have linked Telegram, the bot may ask you to categorize it.
          </li>
        </List>
        <p>
          Gmail data is used only to provide these user-facing features. It is not used for advertising, it is not sold,
          and it is not used to build profiles about you.
        </p>
      </Section>

      <Section id="google-limited-use" title="3. Google API Services: Limited Use disclosure">
        <Callout>
          LedgerBot’s use and transfer to any other app of information received from Google APIs will adhere to the{' '}
          <ExternalLink href="https://developers.google.com/terms/api-services-user-data-policy">
            Google API Services User Data Policy
          </ExternalLink>
          , including the Limited Use requirements.
        </Callout>
        <p>In particular, for data obtained through Google APIs (including Gmail):</p>
        <List>
          <li>We use it only to provide and improve the features described in this policy that you can see and use.</li>
          <li>
            We transfer it only as needed to provide those features (for example to the Gemini API for extraction, and to
            the providers in Section 5 that host the service), to comply with law, or as part of a merger or acquisition
            with your notice.
          </li>
          <li>We do not use it for advertising, including retargeting, personalized or interest-based ads.</li>
          <li>We do not sell it, and we do not use it to determine creditworthiness or for lending.</li>
          <li>We do not use it to develop, improve or train generalized or non-personalized AI or machine-learning models.</li>
          <li>
            No human reads it unless you give explicit consent for specific messages, it is necessary for security
            purposes (such as investigating abuse), it is required to comply with law, or the data has been aggregated
            and anonymized for internal operations.
          </li>
        </List>
      </Section>

      <Section id="how-we-use-information" title="4. How we use information">
        <List>
          <li>To create and secure your account and sign you in.</li>
          <li>To find bank alerts in your inbox and show your transactions, totals and categories.</li>
          <li>To send you categorization prompts and confirmations through Telegram, if you link it.</li>
          <li>To keep the service secure, prevent abuse, and diagnose and fix problems.</li>
          <li>To comply with legal obligations.</li>
        </List>
        <p>We do not use your information for advertising and we do not sell or rent it to anyone.</p>
      </Section>

      <Section id="sharing" title="5. Service providers and sharing">
        <p>
          We share information only with the service providers that run LedgerBot, and only what each needs to do its
          job:
        </p>
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full min-w-[32rem] text-left text-sm">
            <thead className="bg-slate-50 text-slate-900 dark:bg-slate-900 dark:text-white">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Provider</th>
                <th className="px-4 py-2.5 font-semibold">Purpose</th>
                <th className="px-4 py-2.5 font-semibold">Data involved</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              <tr>
                <td className="px-4 py-2.5 align-top">Google (Gmail API)</td>
                <td className="px-4 py-2.5 align-top">Reading new messages with your permission</td>
                <td className="px-4 py-2.5 align-top">Gmail access tokens, message requests</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 align-top">Google (Gemini API)</td>
                <td className="px-4 py-2.5 align-top">Extracting transaction details from bank alerts</td>
                <td className="px-4 py-2.5 align-top">Sender and body of bank alert emails only</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 align-top">Telegram</td>
                <td className="px-4 py-2.5 align-top">Delivering bot messages, if you link the bot</td>
                <td className="px-4 py-2.5 align-top">Chat ID, transaction details in messages</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 align-top">Render</td>
                <td className="px-4 py-2.5 align-top">Hosting the website and server</td>
                <td className="px-4 py-2.5 align-top">All data processed by the service, logs</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 align-top">Neon</td>
                <td className="px-4 py-2.5 align-top">Database hosting</td>
                <td className="px-4 py-2.5 align-top">Stored account, Gmail-link and transaction data</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 align-top">CloudAMQP</td>
                <td className="px-4 py-2.5 align-top">Internal message queue</td>
                <td className="px-4 py-2.5 align-top">Internal user and transaction identifiers only</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          These providers may process data in countries other than yours (for example Singapore or the United States).
          We may also disclose information if required by law, to protect the rights, safety or property of our users or
          others, or as part of a merger or acquisition, in which case this policy will continue to apply to your data.
        </p>
      </Section>

      <Section id="retention" title="6. Retention and deletion">
        <List>
          <li>
            <Strong>Disconnect Gmail</Strong> (Integrations page): we revoke LedgerBot’s access with Google and delete the
            stored refresh token and sync position right away. Transactions already extracted stay in your account until
            you delete your account. You can also revoke access at any time from your{' '}
            <ExternalLink href="https://myaccount.google.com/permissions">Google Account permissions</ExternalLink> page.
          </li>
          <li>
            <Strong>Unlink Telegram</Strong>: we delete your stored chat ID right away. Messages already delivered remain
            in your Telegram chat history under Telegram’s policies.
          </li>
          <li>
            <Strong>Delete a category</Strong>: it is removed, and transactions that used it become uncategorized.
          </li>
          <li>
            <Strong>Delete your account</Strong>: email us (see Section 11). Within 30 days we delete your account,
            transactions, categories and any Gmail or Telegram link data.
          </li>
          <li>
            Operational logs and database backups held by our hosting providers are kept for a limited period and then
            deleted automatically.
          </li>
        </List>
        <p>Otherwise, we keep your data for as long as your account exists.</p>
      </Section>

      <Section id="security" title="7. Security">
        <p>
          All traffic to LedgerBot is encrypted with HTTPS. Passwords are stored only as bcrypt hashes. Sign-in tokens
          expire after 24 hours. Gmail access is read-only and can be revoked at any time. Every request is checked so
          that you can only access your own data. No system is perfectly secure, but we work to protect your information
          and will notify affected users of a breach as required by law.
        </p>
      </Section>

      <Section id="your-rights" title="8. Your choices and rights">
        <p>
          You can view your transactions and categories in the app, change categories, disconnect Gmail, unlink
          Telegram and change your password at any time. You can also ask us for a copy of your data, to correct it, or to
          delete your account. Depending on where you live, you may have additional rights, for example under India’s
          Digital Personal Data Protection Act, 2023 or the EU/UK GDPR, including the right to complain to a data
          protection authority. To make a request, contact us as described in Section 11. We will respond within 30 days.
        </p>
      </Section>

      <Section id="children" title="9. Children">
        <p>
          LedgerBot is not intended for anyone under 18, and we do not knowingly collect data from children. If you
          believe a child has given us data, contact us and we will delete it.
        </p>
      </Section>

      <Section id="changes" title="10. Changes to this policy">
        <p>
          We may update this policy from time to time. When we do, we will change the effective date above. If a change
          is significant (for example, a new use of Gmail data), we will tell you in the app before it takes effect and,
          where required, ask for your consent.
        </p>
      </Section>

      <Section id="contact" title="11. Contact">
        <p>
          For questions about this policy or to exercise your rights, contact us at <ContactLine />. See also our{' '}
          <Link to="/terms-of-service" className="font-medium text-indigo-600 hover:underline dark:text-indigo-400">
            Terms of Service
          </Link>
          .
        </p>
      </Section>
    </LegalDocument>
  );
}

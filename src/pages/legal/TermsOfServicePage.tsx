import { Link } from 'react-router-dom';
import { LEGAL_EFFECTIVE_DATE } from '../../lib/legal';
import { Callout, ContactLine, ExternalLink, LegalDocument, List, Section, Strong } from './LegalLayout';

const linkClass = 'font-medium text-indigo-600 hover:underline dark:text-indigo-400';

export function TermsOfServicePage() {
  return (
    <LegalDocument
      title="Terms of Service"
      effectiveDate={LEGAL_EFFECTIVE_DATE}
      intro={
        <>
          <p>
            These Terms of Service (“Terms”) govern your use of LedgerBot (“LedgerBot”, “we”, “us”), including the
            website, the server that processes your data and the LedgerBot Telegram bot (together, the “Service”). The
            Service is operated by an independent developer. By creating an account or using the Service, you agree to
            these Terms and to our{' '}
            <Link to="/privacy" className={linkClass}>
              Privacy Policy
            </Link>
            . If you do not agree, do not use the Service.
          </p>
          <Callout>
            <Strong>Important:</Strong> LedgerBot organizes information from your bank alerts automatically, using AI.
            It can be wrong or incomplete. It is not a bank, does not move money, and does not give financial advice.
            Always check important figures against your official bank statements.
          </Callout>
        </>
      }
    >
      <Section id="service" title="1. The Service">
        <p>
          LedgerBot lets you connect your Gmail account with read-only access so it can find bank transaction alerts,
          extract transaction details from them, show them in a dashboard, and let you categorize them on the web or
          through a Telegram bot. Features may change over time.
        </p>
      </Section>

      <Section id="eligibility" title="2. Eligibility and your account">
        <List>
          <li>You must be at least 18 years old and able to form a binding contract to use the Service.</li>
          <li>Give accurate registration information and keep it up to date.</li>
          <li>
            Keep your password confidential. You are responsible for activity under your account. Tell us promptly if you
            suspect unauthorized use.
          </li>
          <li>
            Connect only Gmail and Telegram accounts that belong to you or that you are authorized to use. Use the Service
            only for your own transactions.
          </li>
        </List>
      </Section>

      <Section id="third-party" title="3. Gmail, Telegram and other third-party services">
        <p>
          The Service relies on third-party services, including Google (Gmail and Gemini APIs), Telegram, and our hosting
          providers. Your use of Gmail and Telegram remains subject to their own terms and policies. By connecting Gmail
          you authorize LedgerBot to access your messages read-only as described in the Privacy Policy. You can revoke
          this at any time from the Integrations page or your{' '}
          <ExternalLink href="https://myaccount.google.com/permissions">Google Account permissions</ExternalLink>. We are
          not responsible for the availability, accuracy or actions of third-party services, and features may stop working
          if a third party changes or withdraws its service.
        </p>
      </Section>

      <Section id="accuracy" title="4. Accuracy, and no financial advice">
        <List>
          <li>
            Transactions are extracted automatically from emails by software, including an AI model. Amounts, dates,
            merchants, transaction types or categories may be wrong, and some transactions may be missed or duplicated,
            for example when a bank changes its email format or an email is delayed.
          </li>
          <li>
            The Service is a convenience tool for personal record-keeping. It is not a bank, payment service, accounting
            system or official record. It does not initiate, authorize or reverse any payment.
          </li>
          <li>
            Nothing in the Service is financial, investment, tax or legal advice. Do not rely on it as your only source
            for financial decisions, tax filings or disputes with your bank.
          </li>
        </List>
      </Section>

      <Section id="acceptable-use" title="5. Acceptable use">
        <p>You agree not to:</p>
        <List>
          <li>use the Service for anything unlawful, fraudulent or harmful;</li>
          <li>access, or try to access, another person’s account or data;</li>
          <li>
            probe, scan or test the Service for vulnerabilities, or break or bypass its security or authentication,
            except with our written permission;
          </li>
          <li>
            overload or disrupt the Service, including through automated or excessive requests, or interfere with other
            users;
          </li>
          <li>
            reverse-engineer, copy or resell the Service, or use it to build a competing service, except where the law
            allows this regardless of these Terms;
          </li>
          <li>use the Telegram bot to send spam or abusive content.</li>
        </List>
      </Section>

      <Section id="your-data" title="6. Your data">
        <p>
          You keep all rights to your data. You give us a limited permission to host, process and display your data only
          as needed to provide the Service to you, as described in the Privacy Policy. We do not sell your data or use it
          for advertising. You can disconnect integrations at any time and ask us to delete your account and its data.
        </p>
      </Section>

      <Section id="availability" title="7. Availability and changes">
        <p>
          The Service is currently provided free of charge as an independent project. It may be unavailable from time to
          time, for example during maintenance, after periods of inactivity, or because of third-party outages, and it may
          lose or delay processing of some alerts. We may change, suspend or discontinue all or part of the Service at any
          time. Where practical, we will give reasonable notice before discontinuing the Service so you can export or
          review your data. If we introduce paid features, we will tell you in advance and you will not be charged
          without agreeing.
        </p>
      </Section>

      <Section id="termination" title="8. Suspension and termination">
        <p>
          You can stop using the Service at any time and ask us to delete your account. We may suspend or close your
          account if you breach these Terms, if it is needed to protect the Service or other users, or if we are required
          to by law. Sections 4 and 9 to 13 continue to apply after your account ends.
        </p>
      </Section>

      <Section id="disclaimer" title="9. Disclaimer of warranties">
        <p>
          To the fullest extent permitted by law, the Service is provided <Strong>“as is” and “as available”</Strong>,
          without warranties of any kind, express or implied, including warranties of accuracy, completeness,
          merchantability, fitness for a particular purpose, non-infringement, and uninterrupted or error-free operation.
        </p>
      </Section>

      <Section id="liability" title="10. Limitation of liability">
        <p>
          To the fullest extent permitted by law, we will not be liable for any indirect, incidental, special,
          consequential or punitive damages, or for any loss of profits, revenue, data or goodwill, arising from or
          related to your use of, or inability to use, the Service, including decisions made based on information it
          shows. Our total liability for all claims relating to the Service is limited to the greater of the amount you
          paid us for the Service in the 12 months before the claim (if any) and ₹1,000. Nothing in these Terms limits
          liability that cannot be limited under applicable law, such as liability for fraud.
        </p>
      </Section>

      <Section id="indemnity" title="11. Indemnity">
        <p>
          To the extent permitted by law, you agree to compensate us for reasonable losses and costs, including
          reasonable legal fees, that arise from your breach of these Terms or your misuse of the Service.
        </p>
      </Section>

      <Section id="changes" title="12. Changes to these Terms">
        <p>
          We may update these Terms. We will change the effective date above, and for significant changes we will notify
          you in the app before they take effect. If you keep using the Service after changes take effect, you accept
          the updated Terms. If you do not agree, stop using the Service and you may ask us to delete your account.
        </p>
      </Section>

      <Section id="law" title="13. Governing law">
        <p>
          These Terms are governed by the laws of India. The courts of India have jurisdiction over disputes arising from
          them, without affecting any mandatory consumer-protection rights you have where you live.
        </p>
      </Section>

      <Section id="contact" title="14. Contact">
        <p>
          For questions about these Terms, contact us at <ContactLine />.
        </p>
      </Section>
    </LegalDocument>
  );
}

import * as z from "zod/mini";
import type { createYorbis } from "../client.js";
import { orNull, UnknownRecord } from "../core/schemas.js";

/**
 * An owner of the merchant business, for {@link MerchantCollections.owners}.
 *
 * @public
 */
export type MerchantOwner = {
  /** The owner's first name. Sent as `fld_owner_first_name`. */
  ownerFirstName: string;
  /** The owner's middle name. Sent as `fld_owner_middle_name`. */
  ownerMiddleName?: string;
  /** The owner's last name. Sent as `fld_owner_last_name`. */
  ownerLastName: string;
  /** The owner's job title, such as `CEO`. Sent as `fld_owner_title`. */
  ownerTitle?: string;
  /** The owner's street address. Sent as `fld_owner_address`. */
  ownerAddress: string;
  /** The owner's city. Sent as `fld_owner_city`. */
  ownerCity: string;
  /** The owner's state, such as `NY`. Sent as `fld_owner_state`. */
  ownerState: string;
  /** The owner's postal code. Sent as `fld_owner_postal_code`. */
  ownerPostalCode: string;
  /** The owner's country, such as `US`. Sent as `fld_owner_country`. */
  ownerCountry: string;
  /** The owner's date of birth in `YYYY-MM-DD` format. Sent as `fld_owner_dob`. */
  ownerDob: string;
  /** The owner's Social Security number. Sent as `fld_owner_ssn`. */
  ownerSsn: string;
  /** The percentage of the business the owner holds, such as `100`. Sent as `fld_owner_ownership_percentage`. */
  ownerOwnershipPercentage: number;
  /** The owner's email address. Sent as `fld_owner_email`. */
  ownerEmail: string;
  /** The owner's phone number in international format, such as `+12125551234`. Sent as `fld_owner_phone_num`. */
  ownerPhoneNum: string;
};

/**
 * Bank settlement details, for {@link MerchantCollections.bankInfo}.
 *
 * @public
 */
export type MerchantBank = {
  /** The routing number of the settlement account. Sent as `fld_dda_account_routing_number`. */
  ddaAccountRoutingNumber: string;
  /** The name on the settlement account. Sent as `fld_dda_name_on_account`. */
  ddaNameOnAccount: string;
  /** The settlement account number. Sent as `fld_dda_account_number`. */
  ddaAccountNumber: string;
};

/**
 * A gateway product selected for the merchant, for {@link MerchantCollections.products}.
 *
 * @public
 */
export type MerchantProduct = {
  /** The product to select, such as `31 - Yorbis Gateway (New)`. Sent as `fld_product_id`. */
  productId: string;
  /** The number of units of the product. Sent as `fld_product_quantity`. */
  productQuantity?: number;
  /** The price of one unit of the product. Sent as `fld_product_price_per_item`. */
  productPricePerItem?: number;
};

/**
 * The repeating records of a merchant application, for {@link MerchantApplicationParams.collections}.
 *
 * @public
 */
export type MerchantCollections = {
  /** The business owners. Sent as `col_owners`. */
  owners?: MerchantOwner[];
  /** The bank settlement accounts. Sent as `col_bank_info`. */
  bankInfo?: MerchantBank[];
  /** The gateway products selected for the merchant. Sent as `col_products`. */
  products?: MerchantProduct[];
};

/**
 * Parameters for {@link createYorbis | yorbis}`.merchants.create`.
 *
 * @remarks
 * Each property is mapped to the API's `fld_*` wire field, which its summary names.
 * `dba` fields describe the business's trading name ("doing business as"); `legal`
 * fields describe the registered legal entity.
 *
 * @public
 */
export type MerchantApplicationParams = {
  /** The DBA (trading) name of the business, such as `ABC Technologies`. Sent as `fld_dba_name`. */
  dbaName: string;
  /** The DBA street address. Sent as `fld_dba_address`. */
  dbaAddress: string;
  /** The DBA city. Sent as `fld_dba_city`. */
  dbaCity: string;
  /** The DBA state, such as `NY`. Sent as `fld_dba_state`. */
  dbaState: string;
  /** The DBA postal code. Sent as `fld_dba_postal_code`. */
  dbaPostalCode: string;
  /** The DBA country, such as `US`. Sent as `fld_dba_country`. */
  dbaCountry: string;
  /** The DBA phone number in international format, such as `+12125551234`. Sent as `fld_dba_phone_number`. */
  dbaPhoneNumber: string;
  /** The DBA email address, such as `merchant@abctech.com`. Sent as `fld_dba_email`. */
  dbaEmail: string;
  /** The business website as a URI, such as `https://www.abctech.com`. Sent as `fld_business_website`. */
  businessWebsite?: string;
  /** The nature of the business, such as `Retail`. Sent as `fld_business_nature`. */
  businessNature?: string;
  /** A description of the goods or services sold, such as `Software and IT Services`. Sent as `fld_type_of_goods_sold`. */
  typeOfGoodsSold?: string;
  /** The merchant category code, such as `5734`. Sent as `fld_mcc`. */
  mcc?: string;
  /** The date the business opened, in `YYYY-MM-DD` format. Sent as `fld_date_opened`. */
  dateOpened?: string;
  /** The number of years the business has operated. Sent as `fld_years_in_business`. */
  yearsInBusiness?: number;
  /** The registered legal name of the business, such as `ABC Technologies LLC`. Sent as `fld_legal_name`. */
  legalName: string;
  /** The legal entity's street address. Sent as `fld_legal_address`. */
  legalAddress: string;
  /** The legal entity's city. Sent as `fld_legal_city`. */
  legalCity: string;
  /** The legal entity's state, such as `NY`. Sent as `fld_legal_state`. */
  legalState: string;
  /** The legal entity's postal code. Sent as `fld_legal_postal_code`. */
  legalPostalCode: string;
  /** The legal entity's country, such as `US`. Sent as `fld_legal_country`. */
  legalCountry: string;
  /** The legal entity's phone number in international format. Sent as `fld_legal_phone_number`. */
  legalPhoneNumber?: string;
  /** The federal tax ID (EIN) of the business, such as `223456789`. Sent as `fld_federal_tax_id`. */
  federalTaxId: string;
  /** The business entity type, such as `LLC`. Sent as `fld_type_business`. */
  typeBusiness: string;
  /** The state of incorporation, such as `NY`. Sent as `fld_state_incorporated`. */
  stateIncorporated?: string;
  /** The expected monthly card volume. Sent as `fld_monthly_volume`. */
  monthlyVolume?: number;
  /** The expected average ticket (transaction) amount. Sent as `fld_average_ticket`. */
  averageTicket?: number;
  /** The expected highest ticket (transaction) amount. Sent as `fld_high_ticket`. */
  highTicket?: number;
  /** The expected annual American Express volume. Sent as `fld_amex_annual_volume`. */
  amexAnnualVolume?: number;
  /** The percentage of sales that are manually key-entered. Sent as `fld_percent_key_entered`. */
  percentKeyEntered?: number;
  /** The percentage of sales made online. Sent as `fld_percent_of_ecommerce`. */
  percentOfEcommerce?: number;
  /** The percentage of sales taken by mail order or telephone order (MOTO). Sent as `fld_percent_of_moto`. */
  percentOfMoto?: number;
  /** The percentage of sales where the card is swiped. Sent as `fld_percent_of_swiped`. */
  percentOfSwiped?: number;
  /** The percentage of sales to consumers (B2C). Sent as `fld_b2c_sales_percentage`. */
  b2cSalesPercentage?: number;
  /** The percentage of sales to other businesses (B2B). Sent as `fld_b2b_sales_percentage`. */
  b2bSalesPercentage?: number;
  /** The name of the primary contact, such as `John Smith`. Sent as `fld_contact_name`. */
  contactName?: string;
  /** The first name of the individual with control of the business. Sent as `fld_individual_with_control_first_name`. */
  individualWithControlFirstName?: string;
  /** The last name of the individual with control of the business. Sent as `fld_individual_with_control_last_name`. */
  individualWithControlLastName?: string;
  /** The job title of the individual with control of the business, such as `CEO`. Sent as `fld_individual_with_control_title`. */
  individualWithControlTitle?: string;
  /** The date of birth of the individual with control, in `YYYY-MM-DD` format. Sent as `fld_individual_with_control_dob`. */
  individualWithControlDob?: string;
  /** The Social Security number of the individual with control. Sent as `fld_individual_with_control_ssn`. */
  individualWithControlSsn?: string;
  /** The percentage of the business the individual with control holds. Sent as `fld_individual_with_control_ownership_percentage`. */
  individualWithControlOwnershipPercentage?: number;
  /** The street address of the individual with control. Sent as `fld_individual_with_control_address`. */
  individualWithControlAddress?: string;
  /** The city of the individual with control. Sent as `fld_individual_with_control_city`. */
  individualWithControlCity?: string;
  /** The state of the individual with control, such as `NY`. Sent as `fld_individual_with_control_state`. */
  individualWithControlState?: string;
  /** The postal code of the individual with control. Sent as `fld_individual_with_control_postal_code`. */
  individualWithControlPostalCode?: string;
  /** The country of the individual with control, such as `US`. Sent as `fld_individual_with_control_country`. */
  individualWithControlCountry?: string;
  /** The phone number of the individual with control, in international format. Sent as `fld_individual_with_control_phone`. */
  individualWithControlPhone?: string;
  /** The email address of the individual with control. Sent as `fld_individual_with_control_email`. */
  individualWithControlEmail?: string;
  /** The owners, bank accounts and products of the application. Sent as `collections`. */
  collections?: MerchantCollections;
};

const APPLICATION_WIRE: Record<keyof MerchantApplicationParams, string> = {
  dbaName: "fld_dba_name",
  dbaAddress: "fld_dba_address",
  dbaCity: "fld_dba_city",
  dbaState: "fld_dba_state",
  dbaPostalCode: "fld_dba_postal_code",
  dbaCountry: "fld_dba_country",
  dbaPhoneNumber: "fld_dba_phone_number",
  dbaEmail: "fld_dba_email",
  businessWebsite: "fld_business_website",
  businessNature: "fld_business_nature",
  typeOfGoodsSold: "fld_type_of_goods_sold",
  mcc: "fld_mcc",
  dateOpened: "fld_date_opened",
  yearsInBusiness: "fld_years_in_business",
  legalName: "fld_legal_name",
  legalAddress: "fld_legal_address",
  legalCity: "fld_legal_city",
  legalState: "fld_legal_state",
  legalPostalCode: "fld_legal_postal_code",
  legalCountry: "fld_legal_country",
  legalPhoneNumber: "fld_legal_phone_number",
  federalTaxId: "fld_federal_tax_id",
  typeBusiness: "fld_type_business",
  stateIncorporated: "fld_state_incorporated",
  monthlyVolume: "fld_monthly_volume",
  averageTicket: "fld_average_ticket",
  highTicket: "fld_high_ticket",
  amexAnnualVolume: "fld_amex_annual_volume",
  percentKeyEntered: "fld_percent_key_entered",
  percentOfEcommerce: "fld_percent_of_ecommerce",
  percentOfMoto: "fld_percent_of_moto",
  percentOfSwiped: "fld_percent_of_swiped",
  b2cSalesPercentage: "fld_b2c_sales_percentage",
  b2bSalesPercentage: "fld_b2b_sales_percentage",
  contactName: "fld_contact_name",
  individualWithControlFirstName: "fld_individual_with_control_first_name",
  individualWithControlLastName: "fld_individual_with_control_last_name",
  individualWithControlTitle: "fld_individual_with_control_title",
  individualWithControlDob: "fld_individual_with_control_dob",
  individualWithControlSsn: "fld_individual_with_control_ssn",
  individualWithControlOwnershipPercentage: "fld_individual_with_control_ownership_percentage",
  individualWithControlAddress: "fld_individual_with_control_address",
  individualWithControlCity: "fld_individual_with_control_city",
  individualWithControlState: "fld_individual_with_control_state",
  individualWithControlPostalCode: "fld_individual_with_control_postal_code",
  individualWithControlCountry: "fld_individual_with_control_country",
  individualWithControlPhone: "fld_individual_with_control_phone",
  individualWithControlEmail: "fld_individual_with_control_email",
  collections: "collections",
};

const COLLECTIONS_WIRE: Record<keyof MerchantCollections, string> = {
  owners: "col_owners",
  bankInfo: "col_bank_info",
  products: "col_products",
};

const OWNER_WIRE: Record<keyof MerchantOwner, string> = {
  ownerFirstName: "fld_owner_first_name",
  ownerMiddleName: "fld_owner_middle_name",
  ownerLastName: "fld_owner_last_name",
  ownerTitle: "fld_owner_title",
  ownerAddress: "fld_owner_address",
  ownerCity: "fld_owner_city",
  ownerState: "fld_owner_state",
  ownerPostalCode: "fld_owner_postal_code",
  ownerCountry: "fld_owner_country",
  ownerDob: "fld_owner_dob",
  ownerSsn: "fld_owner_ssn",
  ownerOwnershipPercentage: "fld_owner_ownership_percentage",
  ownerEmail: "fld_owner_email",
  ownerPhoneNum: "fld_owner_phone_num",
};

const BANK_WIRE: Record<keyof MerchantBank, string> = {
  ddaAccountRoutingNumber: "fld_dda_account_routing_number",
  ddaNameOnAccount: "fld_dda_name_on_account",
  ddaAccountNumber: "fld_dda_account_number",
};

const PRODUCT_WIRE: Record<keyof MerchantProduct, string> = {
  productId: "fld_product_id",
  productQuantity: "fld_product_quantity",
  productPricePerItem: "fld_product_price_per_item",
};

function renameKeys<T extends object>(value: T, table: Record<keyof T, string>) {
  const wire: Record<string, unknown> = {};
  for (const key of Object.keys(value) as (keyof T)[]) {
    if (value[key] !== undefined) wire[table[key]] = value[key];
  }
  return wire;
}

export function toWireApplication(params: MerchantApplicationParams) {
  const wire = renameKeys(params, APPLICATION_WIRE);
  const { collections } = params;
  if (collections) {
    wire.collections = renameKeys(
      {
        owners: collections.owners?.map((owner) => renameKeys(owner, OWNER_WIRE)),
        bankInfo: collections.bankInfo?.map((bank) => renameKeys(bank, BANK_WIRE)),
        products: collections.products?.map((product) => renameKeys(product, PRODUCT_WIRE)),
      },
      COLLECTIONS_WIRE,
    );
  }
  return wire;
}

/**
 * A field of a {@link MerchantApplication}.
 *
 * @public
 */
export type MerchantApplicationField = {
  /** The wire name of the field, such as `fld_dba_name`. Received as `id`. */
  id: string | null;
  /**
   * The value of the field. Received as `value`. The API schema types it as a string,
   * so a numeric value in the response is a `parse` error.
   */
  value: string | null;
};

/**
 * A merchant onboarding application as returned by {@link createYorbis | yorbis}`.merchants.create`,
 * `get` and `submit`.
 *
 * @remarks
 * Fields the API omits are `null`.
 *
 * @public
 */
export type MerchantApplication = {
  /** The application ID, such as `app_b5e16f2e4bd1fb80`. Received as `id`. */
  id: string | null;
  /** The ID of the processing package, such as `pkg_merrick_tsys`. Received as `package_id`. */
  packageId: string | null;
  /** The application status, such as `draft`, `submitted` or `underwriter_requested_information`. Received as `status`. */
  status: string | null;
  /** The application's fields, passed through as received. Received as `fields`. */
  fields: MerchantApplicationField[] | null;
  /** The application's collections, passed through as received. Received as `collections`. */
  collections: Record<string, unknown>[] | null;
  /** ISO 8601 timestamp of when the application was created. Received as `created_at`. */
  createdAt: string | null;
  /** ISO 8601 timestamp of when the application was last updated. Received as `updated_at`. */
  updatedAt: string | null;
};

export const MerchantApplicationSchema = z.pipe(
  z.object({
    id: orNull(z.string()),
    package_id: orNull(z.string()),
    status: orNull(z.string()),
    fields: orNull(z.array(z.object({ id: orNull(z.string()), value: orNull(z.string()) }))),
    collections: orNull(z.array(UnknownRecord)),
    created_at: orNull(z.string()),
    updated_at: orNull(z.string()),
  }),
  z.transform(
    (wire): MerchantApplication => ({
      id: wire.id,
      packageId: wire.package_id,
      status: wire.status,
      fields: wire.fields,
      collections: wire.collections,
      createdAt: wire.created_at,
      updatedAt: wire.updated_at,
    }),
  ),
);

/**
 * A supporting document type accepted by {@link UploadDocumentParams.type}.
 *
 * @remarks
 * - `"Void Check"` — a voided check for the settlement account.
 * - `"Marketing Materials"` — marketing materials for the business.
 * - `"3 Months of Statements"` — three months of processing or bank statements.
 * - `"Driver License"` — a driver license of an owner.
 * - `"SSN Card"` — a Social Security card of an owner.
 * - `"Form SS4"` — the IRS Form SS-4 that assigned the federal tax ID.
 * - `"Other"` — any other supporting document.
 *
 * @public
 */
export type MerchantDocumentType =
  | "Void Check"
  | "Marketing Materials"
  | "3 Months of Statements"
  | "Driver License"
  | "SSN Card"
  | "Form SS4"
  | "Other";

/**
 * Parameters for {@link createYorbis | yorbis}`.merchants.uploadDocument`.
 *
 * @public
 */
export type UploadDocumentParams = {
  /** The document type. Must match a supported value exactly. Sent as the `type` form field. */
  type: MerchantDocumentType;
  /** The document file: PNG, JPG, JPEG or PDF, at most 9 MB. Sent as the `file` form field. */
  file: Blob;
  /** A unique key of 10 to 100 characters that makes retries safe. Sent as the `Idempotency-Key` header. */
  idempotencyKey?: string;
};

/**
 * A document as returned by {@link createYorbis | yorbis}`.merchants.uploadDocument`.
 *
 * @public
 */
export type MerchantDocument = {
  /** The document ID generated by the processor, such as `doc_67b8e5c129a0`. Received as `id`. */
  id: string | null;
  /** The document type that was uploaded, such as `Void Check`. Received as `type`. */
  type: string | null;
  /** The original file name of the uploaded document, such as `void_check.pdf`. Received as `filename`. */
  filename: string | null;
};

export const MerchantDocumentSchema = z.object({
  id: orNull(z.string()),
  type: orNull(z.string()),
  filename: orNull(z.string()),
}) satisfies z.ZodMiniType<MerchantDocument>;

/**
 * Parameters for {@link createYorbis | yorbis}`.merchants.addInfo`.
 *
 * @public
 */
export type AddInfoParams = {
  /** A clarifying note for underwriting review, 1 to 10,000 characters. Sent as `note`. */
  note: string;
};

/**
 * The legal consent URL as returned by {@link createYorbis | yorbis}`.merchants.getLegalConsentUrl`.
 *
 * @public
 */
export type LegalConsent = {
  /** The hosted URL where the merchant signs the agreement. Received as `url`. */
  url: string | null;
};

export const LegalConsentSchema = z.object({
  url: orNull(z.string()),
}) satisfies z.ZodMiniType<LegalConsent>;

/**
 * A transaction security key as returned by {@link createYorbis | yorbis}`.merchants.generateTransactionSecurityKey`.
 *
 * @public
 */
export type TransactionSecurityKey = {
  /** The payment gateway ID provisioned for the merchant, such as `1363040`. Received as `gatewayId`. */
  gatewayId: string;
  /** The key that authenticates card transactions with the payment gateway. Received as `transactionSecurityKey`. */
  transactionSecurityKey: string;
};

export const TransactionSecurityKeySchema = z.object({
  gatewayId: z.string(),
  transactionSecurityKey: z.string(),
}) satisfies z.ZodMiniType<TransactionSecurityKey>;

/**
 * Parameters for {@link createYorbis | yorbis}`.merchants.configureApplePayDomains`.
 *
 * @public
 */
export type ConfigureApplePayDomainsParams = {
  /** The domains to configure for Apple Pay, such as `checkout.example.com`. At least one is required. Sent as `domains`. */
  domains: string[];
};

/**
 * The Apple Pay domains of a gateway, as returned by `configureApplePayDomains` and `getApplePayDomains`.
 *
 * @public
 */
export type ApplePayDomains = {
  /** The domains enabled for Apple Pay. Received as `domains`. */
  domains: string[] | null;
};

export const ApplePayDomainsSchema = z.object({
  domains: orNull(z.array(z.string())),
}) satisfies z.ZodMiniType<ApplePayDomains>;

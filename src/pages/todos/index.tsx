import { Button, Input, Select, TableProps } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { FormProps } from 'antd/lib';
import { FC, useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AiOutlinePlus } from 'react-icons/ai';
import { PiTrash } from 'react-icons/pi';
import { Link, useNavigate } from 'react-router-dom';
import { AppCard } from '../../components/common/app-card/AppCard';
import { AppForm } from '../../components/common/app-form/AppForm';
import { AppTable } from '../../components/common/app-table/AppTable';
import { BasePage } from '../../components/common/base-page/BasePage';
import { AppDatePicker } from '../../components/inputs/app-date-picker/AppDatePicker';
import { useAppModal } from '../../components/modal-provider/ModalProvider';
import { notify } from '../../components/notify-provider/NotifyProvider';
import { defaultPageSize } from '../../constants/pagination.constant';
import { DateTimeFormat } from '../../enums/date-time-format.enum';
import { useAppSelector } from '../../redux/store';
import { todoRequest } from '../../requests/todo.request';
import { ListTodosQuery, ListTodosResponse, TodoItem } from '../../types/requests/todo.type';
import { datetime } from '../../utils/datetime.util';
import { parseNumber, parseNumberArray, parseString, useQuery } from '../../utils/use-query.util';
import { CategoryEntity } from '../../types/entities/category.entity';
import { enumValues } from '../../utils/enum-values.util';
import { Priority } from '../../enums/priority.enum';
import { TodoPageConfig } from '../../constants/config.constant';

const queryTypes = {
  keyword: parseString(),
  categoryIds: parseNumberArray(),
  createdAtFrom: parseString(),
  updatedAtFrom: parseString(),
  deadlineTo: parseString(),
  priorities: parseNumberArray(),
  page: parseNumber(1),
  pageSize: parseNumber(defaultPageSize),
};

const ListTodosPage: FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const modal = useAppModal();
  const [categoriesList] = useState<CategoryEntity[]>(useAppSelector(state => state.category.categories));

  const [query, setQuery] = useQuery(queryTypes);
  const [data, setData] = useState<ListTodosResponse>();
  const [loadingGet, setLoadingGet] = useState(false);

  const [form] = useForm<ListTodosQuery>();

  const getData = useCallback(async () => {
    try {
      setLoadingGet(true);

      const { page, pageSize, ...rest } = query;
      const params: ListTodosQuery = {
        skip: (page - 1) * pageSize,
        take: pageSize,
        ...rest,
      };

      const listData = await todoRequest.list(params);
      setData(listData);
    } catch {
    } finally {
      setLoadingGet(false);
    }
  }, [query]);

  useEffect(() => {
    const saved = sessionStorage.getItem(TodoPageConfig.TODO_FILTERS_STORAGE_KEY);

    if (!saved) return;

    try {
      const parsed = JSON.parse(saved);
      setQuery(parsed);
      form.setFieldsValue(parsed);
    } catch {}
  }, []);

  useEffect(() => {
    getData();

    const saveFilters = () => {
      const filters = {
        page: query.page,
        pageSize: query.pageSize,
        keyword: query.keyword,
        categoryIds: query.categoryIds,
        createdAtFrom: query.createdAtFrom,
        updatedAtFrom: query.updatedAtFrom,
        deadlineTo: query.deadlineTo,
        priorities: query.priorities,
      };

      sessionStorage.setItem(TodoPageConfig.TODO_FILTERS_STORAGE_KEY, JSON.stringify(filters));
    };

    saveFilters();
  }, [getData]);

  const handleSearch: FormProps<ListTodosQuery>['onFinish'] = (values) => {
    const cleaned = Object.fromEntries(
      Object.entries(values).filter(
        ([_, value]) =>
          value !== undefined &&
          value !== null &&
          value !== ''
      )
    );

    setQuery({
    page: 1,
    pageSize: query.pageSize,
    ...cleaned,
  });
  };

  const columns = useMemo(() => {
    return [
      {
        title: t('todo.name'),
        dataIndex: 'name',
      },
      {
        title: t('todo.deadline'),
        dataIndex: 'deadline',
        render: (value?: string | null) => (value ? datetime(value).format(DateTimeFormat.Date) : ''),
      },
      {
        title: t('todo.categories'),
        dataIndex: 'categories',
        render: (categories: TodoItem['categories']) => categories?.map((e) => e.name).join(', '),
      },
      {
        title: t('todo.created_date'),
        dataIndex: 'createdAt',
        render: (date: string) => datetime(date).format(DateTimeFormat.Date),
      },
      {
        title: t('todo.updated_date'),
        dataIndex: 'updatedAt',
        render: (date: string) => datetime(date).format(DateTimeFormat.Date),
      },
      {
        title: t('common.actions'),
        width: 1,
        fixed: 'right',
        render: (_, record: TodoItem) => (
          <div className="flex items-center justify-center">
            <PiTrash
              className="cursor-pointer text-18 text-danger"
              onClick={(e) => {
                e.stopPropagation();
                modal.confirmDelete(async () => {
                  await todoRequest.delete({ ids: [record.id] });
                  notify.success(t('common.action_successfully', { action: t('common.delete') }));
                  await getData();
                });
              }}
            />
          </div>
        ),
      },
    ] satisfies TableProps<TodoItem>['columns'];
  }, [getData, modal, t]);

  return (
    <BasePage>
      <AppCard>
        <AppForm form={form} onFinish={handleSearch}>
          <div className="app-filter-form">
            <AppForm.Item name="keyword" label={t('todo.name')}>
              <Input
                placeholder={t('todo.search_name')}
                onPressEnter={() => form.submit()}
              />
            </AppForm.Item>
            <AppForm.Item name="categoryIds" label={t('todo.categories')}>
              <Select
                mode="multiple"
                allowClear
                options={categoriesList?.map((c) => ({ value: c.id, label: c.name }))}
                placeholder={t('todo.select_categories')}
              />
            </AppForm.Item>
            <AppForm.Item name="priorities" label={t('category.priority')}>
              <Select
                mode="multiple"
                allowClear
                options={enumValues(Priority).map((e) => ({ value: e, label: t(`enum.priority.${e}`) }))}
                placeholder={t('category.select_priority')}
              />
            </AppForm.Item>
            <AppForm.Item name="deadlineTo" label={t('todo.deadline')}>
              <AppDatePicker displayFormat={DateTimeFormat.Date} />
            </AppForm.Item>
            <AppForm.Item name="createdAtFrom" label={t('todo.created_date')}>
              <AppDatePicker displayFormat={DateTimeFormat.Date} />
            </AppForm.Item>
            <AppForm.Item name="updatedAtFrom" label={t('todo.updated_date')}>
              <AppDatePicker displayFormat={DateTimeFormat.Date} />
            </AppForm.Item>
            <AppForm.Item label=" ">
              <div className="flex items-end justify-end gap-8">
                <Button
                  onClick={() => {
                    form.resetFields();
                    setQuery({});
                  }}
                >
                  {t('common.clear')}
                </Button>
                <Button type="primary" onClick={form.submit}>
                  {t('common.search')}
                </Button>
              </div>
            </AppForm.Item>
          </div>
        </AppForm>
      </AppCard>
      <AppCard className="mt-6 sm:mt-12">
        <div className="mb-12 flex justify-end">
          <Link to="/todos/create">
            <Button icon={<AiOutlinePlus className="text-16" />} type="primary">
              {t('common.create_new')}
            </Button>
          </Link>
        </div>

        <AppTable
          className="flex-1-recursive"
          columns={columns}
          dataSource={data?.todos}
          pagination={{
            total: data?.total,
            pageSize: query.pageSize,
            onChange: (page, pageSize) => setQuery((prev) => ({ ...prev, page, pageSize })),
            current: query.page,
          }}
          loading={loadingGet}
          onRow={(record) => ({
            onClick: () => {
              navigate(`/todos/${record.id}`);
            },
          })}
        />
      </AppCard>
    </BasePage>
  );
};

export default ListTodosPage;
